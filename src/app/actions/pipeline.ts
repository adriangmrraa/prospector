"use server";

import { getSession } from "@/app/actions/auth";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { validatePipelineForm } from "@/lib/lead-pipeline";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type PipelineFormState = { error?: string; success?: string };

export async function setLeadPipeline(
  leadId: number,
  _previous: PipelineFormState,
  form: FormData,
): Promise<PipelineFormState> {
  if (!await getSession()) redirect("/login");
  if (!Number.isInteger(leadId) || leadId < 1 || leadId > 2147483647) {
    return { error: "Prospecto inválido." };
  }
  const validated = validatePipelineForm(form);
  if ("error" in validated) return { error: validated.error };

  const now = new Date();
  const result = await db.update(leads)
    .set({ ...validated.data, pipelineUpdatedAt: now, updatedAt: now })
    .where(eq(leads.id, leadId))
    .returning({ id: leads.id });
  if (!result.length) return { error: "No se encontró el prospecto." };

  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/pipeline");
  return { success: "Seguimiento guardado." };
}
