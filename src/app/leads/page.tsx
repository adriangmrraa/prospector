import { getLeadRubros, getLeads } from "@/app/actions/leads";
import { LeadCardGrid } from "@/components/lead-card-grid";
import { List } from "lucide-react";
import Link from "next/link";
import { LeadRubroFilter } from "@/components/lead-rubro-filter";
import { getActiveRubro } from "@/lib/lead-rubros";

export const dynamic = "force-dynamic";

export default async function LeadsPage({ searchParams }: {
  searchParams: Promise<{ rubro?: string | string[] }>;
}) {
  const [params, rubros] = await Promise.all([searchParams, getLeadRubros()]);
  const rubro = getActiveRubro(params.rubro, rubros.map((row) => row.rubro));
  const leads = await getLeads(rubro);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leads</h1>
          <p className="text-muted-foreground mt-1">
            <span className="font-medium text-foreground">{leads.length} prospectos</span>
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-brand-50 dark:bg-brand-500/10">
          <List className="h-4 w-4 text-brand-500" />
          <span className="text-sm font-medium text-brand-600 dark:text-brand-400">
            {leads.filter((l) => l.telefono || l.scrapedEmail).length} contactables
          </span>
        </div>
      </div>

      <Link className="inline-flex rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted" href="/leads/nuevo">Agregar prospecto</Link>
      <LeadRubroFilter path="/leads" rubros={rubros} active={rubro} />
      <LeadCardGrid leads={leads} />
    </div>
  );
}
