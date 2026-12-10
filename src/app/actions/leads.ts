"use server";

import { db } from "@/db";
import { leads } from "@/db/schema";
import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/app/actions/auth";
import { normalizeLeadRubro } from "@/lib/lead-rubros";

async function requireLeadSession() {
  if (!await getSession()) redirect("/login");
}

// Reading the optional property via the row allows the site to work while migration 0004 is pending.
const optionalTiktok = sql<string | null>`to_jsonb(${leads})->>'tiktok'`;
const leadFields = { ...getTableColumns(leads), tiktok: optionalTiktok };

export async function getLeads(rubro?: string) {
  await requireLeadSession();
  return await db.select(leadFields).from(leads).where(rubro ? eq(leads.rubro, rubro) : undefined).orderBy(desc(leads.rating), leads.id);
}

export async function getLeadById(id: number) {
  await requireLeadSession();
  const result = await db.select(leadFields).from(leads).where(eq(leads.id, id));
  return result[0] || null;
}

const hasCoordinates = sql`${leads.lat} BETWEEN -90 AND 90 AND ${leads.lng} BETWEEN -180 AND 180`;

export async function getLeadsWithCoords(rubro?: string) {
  await requireLeadSession();
  return await db.select({
    id: leads.id, nombre: leads.nombre, rubro: leads.rubro, categoria: leads.categoria, servicios: leads.servicios,
    pipelineStage: leads.pipelineStage, nextAction: leads.nextAction,
    direccion: leads.direccion, barrio: leads.barrio, ciudad: leads.ciudad,
    telefono: leads.telefono, scrapedWhatsapp: leads.scrapedWhatsapp, mensajeWhatsapp: leads.mensajeWhatsapp,
    scrapedEmail: leads.scrapedEmail, website: leads.website, horarios: leads.horarios, mapsUrl: leads.mapsUrl,
    instagram: leads.instagram, scrapedInstagram: leads.scrapedInstagram,
    facebook: leads.facebook, scrapedFacebook: leads.scrapedFacebook, tiktok: optionalTiktok,
    lat: leads.lat, lng: leads.lng, rating: leads.rating, cantReviews: leads.cantReviews, routeOrder: leads.routeOrder,
  }).from(leads)
    .where(and(hasCoordinates, rubro ? eq(leads.rubro, rubro) : undefined))
    .orderBy(desc(leads.rating), leads.id);
}

export async function getLeadRubros(onlyOnMap = false) {
  await requireLeadSession();
  const count = onlyOnMap ? sql<number>`count(*) FILTER (WHERE ${hasCoordinates})` : sql<number>`count(*)`;
  const rows = await db.select({ rubro: leads.rubro, count }).from(leads)
    .groupBy(leads.rubro)
    .orderBy(leads.rubro);
  const result = new Map<string, number>([["clinicas", 0], ["talleres", 0]]);
  for (const row of rows) result.set(row.rubro, Number(row.count));
  return [...result].map(([rubro, count]) => ({ rubro, count }));
}

export async function setLeadRubro(leadId: number, formData: FormData) {
  await requireLeadSession();
  if (!Number.isSafeInteger(leadId) || leadId <= 0 || leadId > 2147483647) {
    throw new Error("Lead inválido.");
  }
  const value = formData.get("rubro");
  const rubro = typeof value === "string" && value.length <= 160 ? normalizeLeadRubro(value) : null;
  if (!rubro) redirect(`/leads/${leadId}?rubroError=1`);
  await db.update(leads).set({ rubro, updatedAt: new Date() }).where(eq(leads.id, leadId));
  revalidatePath("/mapa");
  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
  redirect(`/leads/${leadId}`);
}

export async function getStats(rubro?: string) {
  await requireLeadSession();
  const scope = rubro ? eq(leads.rubro, rubro) : undefined;
  const area = sql<string>`coalesce(nullif(${leads.barrio}, ''), nullif(${leads.ciudad}, ''))`;
  const [totals, neighborhoods] = await Promise.all([
    db.select({
      total: sql<number>`count(*)`,
      withPhone: sql<number>`count(*) FILTER (WHERE ${leads.telefono} IS NOT NULL)`,
      withEmail: sql<number>`count(*) FILTER (WHERE ${leads.scrapedEmail} IS NOT NULL)`,
      withCoords: sql<number>`count(*) FILTER (WHERE ${hasCoordinates})`,
      withWhatsapp: sql<number>`count(*) FILTER (WHERE ${leads.scrapedWhatsapp} IS NOT NULL)`,
      withInstagram: sql<number>`count(*) FILTER (WHERE coalesce(${leads.scrapedInstagram}, ${leads.instagram}) IS NOT NULL)`,
      withWebsite: sql<number>`count(*) FILTER (WHERE ${leads.website} IS NOT NULL)`,
    }).from(leads).where(scope),
    db.select({ barrio: area, count: sql<number>`count(*)` })
      .from(leads)
      .where(and(scope, sql`${area} IS NOT NULL`))
      .groupBy(area)
      .orderBy(sql`count(*) desc`, area)
      .limit(10),
  ]);
  const result = totals[0];
  return {
    total: Number(result?.total || 0), withPhone: Number(result?.withPhone || 0),
    withEmail: Number(result?.withEmail || 0), withCoords: Number(result?.withCoords || 0),
    withWhatsapp: Number(result?.withWhatsapp || 0), withInstagram: Number(result?.withInstagram || 0),
    withWebsite: Number(result?.withWebsite || 0),
    barrios: neighborhoods.map(({ barrio, count }) => ({ barrio, count: Number(count) })),
  };
}
