import { getLeadRubros } from "@/app/actions/leads";
import { createLead } from "@/app/actions/intake";
import { formatLeadRubro } from "@/lib/lead-rubros";
import Link from "next/link";

const field = "w-full rounded-lg border bg-background px-3 py-2 text-sm";
const fields = [
  { name: "nombre", title: "Nombre comercial", required: true, max: 300 },
  { name: "rubro", title: "Rubro (existente o nuevo)", required: true, max: 80 },
  { name: "ciudad", title: "Localidad", required: true, max: 200 },
  { name: "direccion", title: "Dirección", max: 500 },
  { name: "telefono", title: "Teléfono publicado", placeholder: "+54…", max: 30, type: "tel" },
  { name: "whatsapp", title: "WhatsApp publicado", placeholder: "https://wa.me/…", max: 180, type: "url" },
  { name: "website", title: "Sitio web oficial", placeholder: "https://…", max: 500, type: "url" },
  { name: "instagram", title: "Perfil de Instagram", placeholder: "https://www.instagram.com/…", max: 250, type: "url" },
  { name: "facebook", title: "Perfil de Facebook", placeholder: "https://www.facebook.com/…", max: 250, type: "url" },
  { name: "tiktok", title: "Perfil de TikTok", placeholder: "https://www.tiktok.com/@…", max: 250, type: "url" },
  { name: "lat", title: "Latitud", placeholder: "-31.4", max: 16 },
  { name: "lng", title: "Longitud", placeholder: "-64.2", max: 16 },
  { name: "fuente", title: "Fuente pública", placeholder: "https://…", max: 1000, type: "url" },
];

export default async function NewLeadPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [params, rubros] = await Promise.all([searchParams, getLeadRubros()]);
  const choices = new Set(["clinicas", "talleres", ...rubros.map((row) => row.rubro)]);
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link href="/leads" className="text-sm underline">Volver a leads</Link>
      <h1 className="text-3xl font-bold">Nuevo prospecto</h1>
      <p className="text-muted-foreground">Agregá solo datos comerciales verificables. Sin coordenadas confirmadas, la ficha queda en Leads y Pipeline, pero no en el mapa.</p>
      {params.error && <p role="alert" className="rounded-md border p-3 text-sm text-destructive">{params.error.slice(0, 180)}</p>}
      <form action={createLead} className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
        {fields.map((item) => <label key={item.name} className="space-y-1 text-sm">
          <span>{item.title}</span>
          <input name={item.name} type={item.type ?? "text"} className={field}
            list={item.name === "rubro" ? "rubros" : undefined} required={item.required}
            maxLength={item.max} placeholder={item.placeholder} />
        </label>)}
        <datalist id="rubros">{[...choices].map((id) => <option key={id} value={formatLeadRubro(id)} />)}</datalist>
        <button type="submit" className="self-end rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted">Guardar prospecto</button>
      </form>
    </div>
  );
}
