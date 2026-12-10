import Link from "next/link";
import { formatLeadRubro } from "@/lib/lead-rubros";

export function LeadRubroFilter({ path, rubros, active }: {
  path: "/" | "/mapa" | "/leads" | "/guia";
  rubros: { rubro: string; count: number }[];
  active?: string;
}) {
  const options = [{ rubro: undefined, count: rubros.reduce((n, x) => n + x.count, 0) }, ...rubros];
  return (
    <nav aria-label="Filtrar por rubro" className="flex flex-wrap gap-2">
      {options.map(({ rubro, count }) => (
        <Link
          key={rubro ?? "todos"}
          href={rubro ? { pathname: path, query: { rubro } } : path}
          aria-current={rubro === active ? "page" : undefined}
          className={`rounded-lg border px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 ${
            rubro === active ? "border-brand-600 bg-brand-600 text-white" : "border-border hover:bg-muted"
          }`}
        >
          {rubro ? formatLeadRubro(rubro) : "Todos"} <span className="ml-1 tabular-nums opacity-75">{count}</span>
        </Link>
      ))}
    </nav>
  );
}
