"use server";

import { db } from "@/db";
import { leads } from "@/db/schema";
import { getSession } from "@/app/actions/auth";
import { validateLeadIntake } from "@/lib/lead-intake";
import { and, eq, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createLead(form: FormData) {
  if (!await getSession()) redirect("/login");
  const parsed = validateLeadIntake(form);
  if ("error" in parsed) redirect(`/leads/nuevo?error=${encodeURIComponent(parsed.error ?? "Revisá los datos del prospecto.")}`);
  const l = parsed.data;
  const norm = (v: unknown) => sql`regexp_replace(translate(lower(coalesce(${v},'')), 'áéíóúüñ','aeiouun'),'[^a-z0-9]','','g')`;
  const waDigits = l.scrapedWhatsapp?.split("/").at(-1)?.slice(-10);
  const phoneDigits = l.telefono?.replace(/\D/g, "").slice(-10);
  const hasPhone = (value: string) => sql`
    right(regexp_replace(coalesce(${leads.telefono}, ''), '[^0-9]', '', 'g'), 10) = ${value}
    OR right(regexp_replace(split_part(coalesce(${leads.scrapedWhatsapp}, ''),'?',1), '[^0-9]','','g'), 10) = ${value}`;
  const matches = await db.select({ id: leads.id }).from(leads).where(or(
    and(eq(norm(leads.nombre), norm(l.nombre)), eq(norm(leads.ciudad), norm(l.ciudad))),
    waDigits ? hasPhone(waDigits) : undefined,
    phoneDigits ? hasPhone(phoneDigits) : undefined,
  )).limit(2);
  if (matches.length) redirect("/leads/nuevo?error=Ya%20hay%20una%20ficha%20con%20ese%20nombre%20y%20localidad%20o%20contacto.");
  const [row] = await db.insert(leads).values(l).returning({ id: leads.id });
  revalidatePath("/");
  revalidatePath("/mapa");
  revalidatePath("/leads");
  revalidatePath("/pipeline");
  redirect(`/leads/${row.id}`);
}
