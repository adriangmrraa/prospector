export const PIPELINE_STAGES = [
  ["nuevo", "Nuevo"],
  ["calificado", "Calificado"],
  ["contactado", "Contactado"],
  ["reunion", "Reunión"],
  ["propuesta", "Propuesta"],
  ["ganado", "Ganado"],
  ["perdido", "Perdido"],
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number][0];
export const PIPELINE_TIME_ZONE = "America/Argentina/Cordoba";

export function isPipelineStage(value: unknown): value is PipelineStage {
  return PIPELINE_STAGES.some(([stage]) => stage === value);
}

export function isClosedStage(stage: PipelineStage) {
  return stage === "ganado" || stage === "perdido";
}

export function pipelineDateValue(date: Date | null): string {
  return date ? date.toISOString().slice(0, 10) : "";
}

export function pipelineToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: PIPELINE_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  return [get("year"), get("month"), get("day")].join("-");
}

export function pipelineDue(stage: PipelineStage, date: Date | null, today: string) {
  if (isClosedStage(stage) || !date) return null;
  const day = pipelineDateValue(date);
  return day < today ? "overdue" : day === today ? "today" : "scheduled";
}

export function validatePipelineForm(form: FormData) {
  const stage = form.get("stage");
  const action = form.get("nextAction");
  const day = form.get("nextActionAt");
  const notes = form.get("notes");
  if (!isPipelineStage(stage)) return { error: "Elegí una etapa válida." } as const;
  if (typeof action !== "string" || action.length > 500) {
    return { error: "El próximo paso admite hasta 500 caracteres." } as const;
  }
  if (typeof notes !== "string" || notes.length > 4000) {
    return { error: "Las notas admiten hasta 4000 caracteres." } as const;
  }
  if (stage === "ganado" && form.get("confirmWon") !== "yes") {
    return { error: "Confirmá que revisaste el cierre y que la venta está ganada." } as const;
  }
  if (typeof day !== "string") return { error: "Ingresá una fecha válida." } as const;
  if (day && !/^[2-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/.test(day)) {
    return { error: "Ingresá una fecha válida." } as const;
  }
  // Treat the deadline as a Córdoba calendar day, stored at UTC midnight.
  const date = day ? new Date(day + "T00:00:00.000Z") : null;
  if (date && (!Number.isFinite(date.valueOf()) || pipelineDateValue(date) !== day)) {
    return { error: "Ingresá una fecha válida." } as const;
  }
  const nextAction = action.trim() || null;
  if (!isClosedStage(stage) && date && !nextAction) {
    return { error: "Escribí el próximo paso antes de ponerle una fecha." } as const;
  }
  return {
    data: {
      pipelineStage: stage,
      nextAction: isClosedStage(stage) ? null : nextAction,
      nextActionAt: isClosedStage(stage) ? null : date,
      pipelineNotes: notes.trim() || null,
    },
  } as const;
}
