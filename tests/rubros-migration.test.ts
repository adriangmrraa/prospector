import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { formatLeadRubro, getActiveRubro, normalizeLeadRubro } from "../src/lib/lead-rubros";

test("los rubros se normalizan y permiten incorporar nuevos nichos", () => {
  assert.equal(normalizeLeadRubro(" Clínica "), "clinicas");
  assert.equal(normalizeLeadRubro("Talleres"), "talleres");
  assert.equal(normalizeLeadRubro(" Servicios técnicos "), "servicios-tecnicos");
  assert.equal(normalizeLeadRubro("Todos"), null);
  assert.equal(normalizeLeadRubro("!!!"), null);
  assert.equal(formatLeadRubro("servicios-tecnicos"), "Servicios tecnicos");
  assert.equal(getActiveRubro("talleres", ["clinicas", "talleres"]), "talleres");
  assert.equal(getActiveRubro(["talleres", "clinicas"], ["talleres"]), undefined);
  assert.equal(getActiveRubro("ausente", ["talleres"]), undefined);
  assert.equal(getActiveRubro("__proto__", ["talleres"]), undefined);
});

test("la migración preserva visitas y datos, clasifica conocidos y se puede ejecutar de nuevo", async () => {
  const db = new PGlite();
  try {
    for (const name of ["0000_magenta_speed", "0001_neat_nighthawk"]) {
      await db.exec(await readFile(`drizzle/${name}.sql`, "utf8"));
    }
    await db.exec(`
      INSERT INTO leads (nombre, categoria, termino_busqueda, lat, lng, telefono, scraped_whatsapp)
      VALUES ('Dental demo','Dentista',NULL,-31.4,-64.1,'+5493510000001','https://wa.me/5493510000001'),
             ('Demo Taller','Taller automotriz','Talleres de Córdoba',-31.5,-64.1,NULL,NULL),
             ('Demo no clasificado','Comercio',NULL,NULL,NULL,NULL,NULL),
             ('Demo Estética','Estética facial',NULL,-31.4,-64.2,NULL,NULL);
      INSERT INTO lead_visits (lead_id, status, notes) VALUES (1,'visited','nota previa');
    `);
    const migration = await readFile("drizzle/0002_lead_rubros_pipeline.sql", "utf8");
    await db.exec(migration);
    const servicesMigration = await readFile("drizzle/0003_lead_servicios.sql", "utf8");
    await db.exec(servicesMigration);
    await db.exec("UPDATE leads SET servicios = 'Diagnóstico' WHERE id=2");
    await db.exec(servicesMigration);
    assert.deepEqual((await db.query("SELECT servicios FROM leads WHERE id=2")).rows, [{ servicios: "Diagnóstico" }]);
    const expected = [
      { rubro: "clinicas", pipeline_stage: "nuevo" },
      { rubro: "talleres", pipeline_stage: "nuevo" },
      { rubro: "sin-clasificar", pipeline_stage: "nuevo" },
      { rubro: "estetica", pipeline_stage: "nuevo" },
    ];
    assert.deepEqual((await db.query("SELECT rubro, pipeline_stage FROM leads ORDER BY id")).rows, expected);
    const talleres = await db.query("SELECT nombre FROM leads WHERE rubro = $1 AND lat BETWEEN -90 AND 90 AND lng BETWEEN -180 AND 180", ["talleres"]);
    assert.deepEqual(talleres.rows, [{ nombre: "Demo Taller" }]);
    await db.exec("UPDATE leads SET rubro = 'indumentaria', pipeline_stage = 'contactado', next_action = 'Llamar' WHERE id = 2");
    await db.exec("UPDATE leads SET rubro = 'sin-clasificar' WHERE id = 1");
    await db.exec(migration);
    assert.deepEqual((await db.query("SELECT rubro, pipeline_stage, next_action FROM leads WHERE id=2")).rows, [
      { rubro: "indumentaria", pipeline_stage: "contactado", next_action: "Llamar" },
    ]);
    assert.deepEqual((await db.query("SELECT rubro, telefono, scraped_whatsapp FROM leads WHERE id=1")).rows, [
      { rubro: "sin-clasificar", telefono: "+5493510000001", scraped_whatsapp: "https://wa.me/5493510000001" },
    ]);
    assert.deepEqual((await db.query("SELECT notes FROM lead_visits")).rows, [{ notes: "nota previa" }]);
    await assert.rejects(db.exec("UPDATE leads SET rubro='todos' WHERE id=1"));
    await assert.rejects(db.exec("UPDATE leads SET pipeline_stage='inventado' WHERE id=1"));
  } finally {
    await db.close();
  }
});

test("el alta manual exige evidencia para WhatsApp y GPS", async () => {
  const { validateLeadIntake } = await import("../src/lib/lead-intake");
  const form = new FormData();
  form.set("nombre", "Taller de prueba");
  form.set("ciudad", "Córdoba");
  form.set("rubro", "Talleres");
  form.set("whatsapp", "https://wa.me/5493510000001?text=hola");
  form.set("lat", "-31,4567");
  assert.match(validateLeadIntake(form).error ?? "", /fuente/);
  form.set("fuente", "https://ejemplo.invalid/contacto");
  assert.match(validateLeadIntake(form).error ?? "", /coordenadas/);
  form.set("lng", "-64.19"); form.set("direccion", "Calle 123");
  const val = validateLeadIntake(form).data;
  assert.equal(val?.scrapedWhatsapp, "https://wa.me/5493510000001");
  assert.equal(val?.lat, "-31.4567");
  assert.equal(val?.rubro, "talleres");
  form.set("whatsapp", "https://wa.me.ejemplo.invalid/5493510000001");
  assert.match(validateLeadIntake(form).error ?? "", /enlace público/);
});

test("el botón de WhatsApp usa el canal publicado y conserva el prefijo", async () => {
  const { draftWhatsAppLink, publicWebUrl } = await import("../src/lib/lead-contact");
  const url = new URL(draftWhatsAppLink({ nombre: "Taller & Prueba", rubro: "talleres",
    whatsapp: "https://wa.me/543512345678", mensaje: "Hola, equipo. ¿Coordinamos?" })!);
  assert.equal(url.pathname, "/543512345678");
  assert.match(url.searchParams.get("text")!, /CAR CHECK/);
  assert.doesNotMatch(url.searchParams.get("text")!, /¿Coordinamos\?/);
  assert.equal(draftWhatsAppLink({ nombre: "Taller", rubro: "talleres", whatsapp: null }), null);
  assert.equal(draftWhatsAppLink({ nombre: "Taller", rubro: "talleres", whatsapp: "https://wa.me.evil.invalid/543512345678" }), null);
  assert.match(draftWhatsAppLink({ nombre: "Taller", rubro: "talleres", whatsapp: "https://api.whatsapp.com/send?phone=5493512345678" })!, /diagn%C3%B3stico/);
  assert.equal(publicWebUrl("javascript:alert(1)"), null);
  assert.equal(publicWebUrl("ejemplo.com"), "https://ejemplo.com/");
});
