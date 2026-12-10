import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/app/actions/auth";
import { getLeadRubros } from "@/app/actions/leads";
import { formatLeadRubro, getActiveRubro } from "@/lib/lead-rubros";
import ClinicGuide from "./clinic-guide";
import { GenericGuide, TalleresGuide } from "./talleres-guide";

export default async function GuiaPage({ searchParams }: {
  searchParams: Promise<{ rubro?: string | string[] }>;
}) {
  if (!await getSession()) redirect("/login");
  const [params, rubros] = await Promise.all([searchParams, getLeadRubros()]);
  const options = [...new Set(["clinicas", "talleres", ...rubros.map(({ rubro }) => rubro)])];
  const active = getActiveRubro(params.rubro, options) ?? "clinicas";

  return (
    <div>
      <nav className="mb-6 space-y-2 print:hidden" aria-label="Elegir guía comercial por rubro">
        <p className="text-sm font-semibold">Guías comerciales por rubro</p>
        <ul className="flex flex-wrap gap-2">
          {options.map((rubro) => (
            <li key={rubro}>
              <Link
                href={{ pathname: "/guia", query: { rubro } }}
                aria-current={active === rubro ? "page" : undefined}
                className={`inline-block rounded-lg border px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  active === rubro ? "border-brand-600 bg-brand-600 text-white" : "border-border hover:bg-muted"
                }`}
              >
                {formatLeadRubro(rubro)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {active === "clinicas" ? <ClinicGuide /> : active === "talleres" ? <TalleresGuide /> : <GenericGuide rubro={active} />}
    </div>
  );
}
