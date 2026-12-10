"use client";

import { useActionState, useState } from "react";
import { setLeadPipeline } from "@/app/actions/pipeline";
import type { Lead } from "@/db/schema";
import { PIPELINE_STAGES, isClosedStage, isPipelineStage, pipelineDateValue } from "@/lib/lead-pipeline";

const field = "w-full rounded-md border bg-background px-3 py-2 text-sm";

export function LeadPipelinePanel({ lead }: {
  lead: Pick<Lead, "id" | "pipelineStage" | "nextAction" | "nextActionAt" | "pipelineNotes">;
}) {
  const [state, action, pending] = useActionState(setLeadPipeline.bind(null, lead.id), {});
  const [stage, setStage] = useState(isPipelineStage(lead.pipelineStage) ? lead.pipelineStage : "nuevo");
  const [next, setNext] = useState(lead.nextAction ?? "");
  const [date, setDate] = useState(pipelineDateValue(lead.nextActionAt));
  const [notes, setNotes] = useState(lead.pipelineNotes ?? "");
  const closed = isClosedStage(stage);

  return (
    <section className="space-y-3 rounded-xl border bg-card p-4" aria-labelledby="pipeline-heading">
      <div>
        <h2 id="pipeline-heading" className="text-lg font-semibold">Seguimiento comercial</h2>
        <p className="text-sm text-muted-foreground">Registrá el próximo paso. No se envía ningún mensaje.</p>
      </div>
      <form action={action}>
        <fieldset disabled={pending} className="space-y-3">
          <label className="block space-y-1 text-sm">
            <span>Etapa</span>
            <select className={field} name="stage" value={stage}
              onChange={(event) => { if (isPipelineStage(event.target.value)) setStage(event.target.value); }}>
              {PIPELINE_STAGES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          {!closed ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span>Próximo paso</span>
                <input className={field} name="nextAction" maxLength={500} value={next}
                  onChange={(event) => setNext(event.target.value)} placeholder="Ej.: coordinar una demo" />
              </label>
              <label className="space-y-1 text-sm">
                <span>Fecha límite (Córdoba)</span>
                <input className={field} type="date" name="nextActionAt" min="2000-01-01" max="9999-12-31"
                  value={date} onChange={(event) => setDate(event.target.value)} />
              </label>
            </div>
          ) : (
            <>
              <input type="hidden" name="nextAction" value="" />
              <input type="hidden" name="nextActionAt" value="" />
              <p className="text-sm text-muted-foreground">Al cerrar el prospecto se elimina el próximo paso pendiente.</p>
            </>
          )}
          {stage === "ganado" && (
            <label className="flex items-start gap-2 text-sm font-medium">
              <input className="mt-1" type="checkbox" name="confirmWon" value="yes" required />
              Revisé el cierre y confirmo que esta venta está ganada.
            </label>
          )}
          <label className="block space-y-1 text-sm">
            <span>Notas internas</span>
            <textarea className={field} name="notes" rows={3} maxLength={4000} value={notes}
              onChange={(event) => setNotes(event.target.value)} />
          </label>
          <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60">
            {pending ? "Guardando…" : "Guardar seguimiento"}
          </button>
        </fieldset>
        {state.error && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{state.error}</p>}
        {state.success && <p role="status" className="mt-2 text-sm text-green-700 dark:text-green-400">{state.success}</p>}
      </form>
    </section>
  );
}
