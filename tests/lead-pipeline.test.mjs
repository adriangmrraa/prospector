import { test } from "node:test";
import assert from "node:assert/strict";
import { isPipelineStage, pipelineDue, pipelineToday, validatePipelineForm } from "../src/lib/lead-pipeline.ts";

function form(overrides = {}) {
  const data = new FormData();
  const values = { stage: "contactado", nextAction: "Coordinar demo", nextActionAt: "2026-12-10", notes: "Pidió disponibilidad", ...overrides };
  for (const [field, value] of Object.entries(values)) if (value != null) data.set(field, value);
  return data;
}

test("accepts canonical stages and normalizes a manual follow-up", () => {
  assert.equal(isPipelineStage("reunion"), true);
  assert.equal(isPipelineStage("Reunión"), false);
  assert.deepEqual(validatePipelineForm(form({ nextAction: "  Coordinar demo  ", notes: "  Hablamos ayer " })), {
    data: {
      pipelineStage: "contactado", nextAction: "Coordinar demo",
      nextActionAt: new Date("2026-12-10T00:00:00Z"), pipelineNotes: "Hablamos ayer",
    },
  });
  assert.ok(validatePipelineForm(form({ stage: "invalid" })).error);
});

test("rejects invalid calendar dates, a deadline without a task and oversized notes", () => {
  assert.ok(validatePipelineForm(form({ nextActionAt: "2026-02-30" })).error);
  assert.ok(validatePipelineForm(form({ nextAction: " " })).error);
  assert.ok(validatePipelineForm(form({ notes: "x".repeat(4001) })).error);
  assert.ok(validatePipelineForm(form({ nextActionAt: null })).error);
});

test("won is explicitly confirmed and closed stages clear upcoming actions", () => {
  assert.ok(validatePipelineForm(form({ stage: "ganado" })).error);
  for (const stage of ["ganado", "perdido"]) {
    const result = validatePipelineForm(form({ stage, confirmWon: "yes" }));
    assert.equal(result.data.pipelineStage, stage);
    assert.equal(result.data.nextActionAt, null);
    assert.equal(result.data.nextAction, null);
    assert.equal(result.data.pipelineNotes, "Pidió disponibilidad");
  }
});

test("due labels use the Córdoba date rather than UTC day", () => {
  const today = pipelineToday(new Date("2026-12-11T02:30:00Z"));
  const date = (day) => new Date(`2026-12-${day}T00:00:00Z`);
  assert.equal(today, "2026-12-10");
  assert.equal(pipelineDue("reunion", date("09"), today), "overdue");
  assert.equal(pipelineDue("reunion", date("10"), today), "today");
  assert.equal(pipelineDue("reunion", date("11"), today), "scheduled");
  assert.equal(pipelineDue("ganado", date("09"), today), null);
});
