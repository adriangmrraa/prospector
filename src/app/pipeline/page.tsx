import Link from "next/link";
import { redirect } from "next/navigation";
import { and, asc, count, eq, sql } from "drizzle-orm";
import { getSession } from "@/app/actions/auth";
import { getLeadRubros } from "@/app/actions/leads";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { formatLeadRubro, getActiveRubro } from "@/lib/lead-rubros";
import { PIPELINE_STAGES, isPipelineStage, pipelineDateValue, pipelineDue, pipelineToday } from "@/lib/lead-pipeline";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 100;
const field = "w-full rounded-md border bg-background px-3 py-2 text-sm";
const dueLabels = { overdue: "Vencido", today: "Para hoy", scheduled: "Programado" };
const dueColors = {
  overdue: "text-red-700 dark:text-red-400",
  today: "text-amber-800 dark:text-amber-300",
  scheduled: "text-muted-foreground",
};

type SearchParams = Record<"rubro" | "etapa" | "pagina", string | string[] | undefined>;

export default async function PipelinePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  if (!await getSession()) redirect("/login");
  const [params, rubros] = await Promise.all([searchParams, getLeadRubros()]);
  const rubro = getActiveRubro(params.rubro, rubros.map((row) => row.rubro));
  const stage = isPipelineStage(params.etapa) ? params.etapa : undefined;
  const requestedPage = typeof params.pagina === "string" && /^[0-9]{1,9}$/.test(params.pagina)
    ? Math.max(1, Number(params.pagina))
    : 1;
  const today = pipelineToday();
  const where = and(rubro ? eq(leads.rubro, rubro) : undefined, stage ? eq(leads.pipelineStage, stage) : undefined);
  const [totals] = await db.select({ total: count() }).from(leads).where(where);
  const total = totals?.total ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, lastPage);
  const records = await db.select({
    id: leads.id, nombre: leads.nombre, rubro: leads.rubro, stage: leads.pipelineStage,
    next: leads.nextAction, deadline: leads.nextActionAt,
  }).from(leads).where(where)
    .orderBy(sql`CASE WHEN ${leads.pipelineStage} IN ('ganado', 'perdido') THEN NULL ELSE ${leads.nextActionAt} END ASC NULLS LAST`, asc(leads.id))
    .limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE);
  const groups = PIPELINE_STAGES.filter(([id]) => !stage || stage === id)
    .map(([id, label]) => ({ id, label, records: records.filter((lead) => lead.stage === id) }));
  const urlFor = (target: number) => {
    const query = new URLSearchParams();
    if (rubro) query.set("rubro", rubro);
    if (stage) query.set("etapa", stage);
    query.set("pagina", String(target));
    return `/pipeline?${query}`;
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Pipeline comercial</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {total} prospectos. Los seguimientos vencidos aparecen primero dentro de cada etapa.
        </p>
      </header>
      <form action="/pipeline" method="get" className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4">
        <label className="min-w-40 space-y-1 text-sm">
          <span>Rubro</span>
          <select className={field} name="rubro" defaultValue={rubro ?? ""}>
            <option value="">Todos</option>
            {rubros.map(({ rubro: id }) => <option key={id} value={id}>{formatLeadRubro(id)}</option>)}
          </select>
        </label>
        <label className="min-w-40 space-y-1 text-sm">
          <span>Etapa</span>
          <select className={field} name="etapa" defaultValue={stage ?? ""}>
            <option value="">Todas</option>
            {PIPELINE_STAGES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <Button type="submit">Aplicar filtros</Button>
        {(rubro || stage) && <Link href="/pipeline" className="px-2 py-2 text-sm underline">Limpiar</Link>}
      </form>
      {records.length === 0 && <p className="rounded-xl border p-4 text-muted-foreground">No hay prospectos con estos filtros.</p>}
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => (
          <section key={group.id} className="min-w-0 rounded-xl border bg-card p-4" aria-labelledby={`stage-${group.id}`}>
            <h2 id={`stage-${group.id}`} className="font-semibold">{group.label} ({group.records.length})</h2>
            {group.records.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Sin prospectos en esta página.</p> : (
              <ul className="mt-2 divide-y">
                {group.records.map((lead) => {
                  const due = pipelineDue(group.id, lead.deadline, today);
                  const date = pipelineDateValue(lead.deadline);
                  return (
                    <li className="py-3" key={lead.id}>
                      <Link href={`/leads/${lead.id}`} className="font-medium wrap-break-word hover:underline">{lead.nombre}</Link>
                      <p className="text-xs text-muted-foreground">{formatLeadRubro(lead.rubro)}</p>
                      {lead.next && <p className="mt-1 text-sm wrap-break-word">{lead.next}</p>}
                      {!lead.next && !due && group.id !== "ganado" && group.id !== "perdido" &&
                        <p className="mt-1 text-sm text-muted-foreground">Sin próximo paso</p>}
                      {due && (
                        <p className={`text-sm font-medium ${dueColors[due]}`}>
                          {dueLabels[due]} · <time dateTime={date}>{date.split("-").reverse().join("/")}</time>
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ))}
      </div>
      {lastPage > 1 && (
        <nav aria-label="Páginas del pipeline" className="flex flex-wrap items-center gap-4 text-sm">
          {page > 1 && <Link href={urlFor(page - 1)} className="underline">Anterior</Link>}
          <span>Página {page} de {lastPage}</span>
          {page < lastPage && <Link href={urlFor(page + 1)} className="underline">Siguiente</Link>}
        </nav>
      )}
    </div>
  );
}
