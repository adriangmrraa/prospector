import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { carCheckWhatsAppMessage, draftWhatsAppLink } from "../src/lib/lead-contact.ts";
import { WhatsAppButton } from "../src/components/whatsapp-button.tsx";

const workshop = {
  nombre: "Taller Unión & Hermanos",
  rubro: "talleres",
  ciudad: "Córdoba Capital",
  whatsapp: "https://wa.me/5493510000000?text=plantilla+desactualizada",
  mensaje: "Hola, soy Héctor González. Mensaje de la campaña anterior.",
};
const href = (input) => new URL(draftWhatsAppLink(input));

test("the workshop draft replaces old campaign text while keeping the original number, accents, and sender", () => {
  const link = href(workshop);
  assert.equal(link.pathname, "/5493510000000");
  assert.equal(link.searchParams.get("text"), "Hola, Taller Unión & Hermanos. Soy Héctor González, de CAR CHECK. Actualizamos e instalamos software de diagnóstico compatible, vendemos software de información técnica con licencia y damos capacitación práctica. En Córdoba podemos ir a tu taller y capacitarte ahí. ¿Qué equipo usás hoy y qué te gustaría resolver?");
  assert.match(link.href, /Uni%C3%B3n%20%26/);
  assert.equal(href({ ...workshop, useSavedDraft: true }).searchParams.get("text"), workshop.mensaje);
  assert.equal(link.searchParams.get("text"), carCheckWhatsAppMessage(workshop));
});

test("remote draft does not promise a visit outside Córdoba or for an unknown city", () => {
  for (const ciudad of ["Rosario", "Villa María", null]) {
    const input = { ...workshop, ciudad, direccion: "Av. Córdoba 123, Rosario, Santa Fe", mensaje: null };
    const text = href(input).searchParams.get("text");
    assert.match(text, /Soy Adrián Gamarra, de CAR CHECK/);
    assert.match(text, /hacer la instalación remota cuando sea compatible/);
    assert.doesNotMatch(text, /ir a tu taller|comentá|mandá DM|40%/);
  }
});

test("a verified Córdoba province suffix also offers the visit", () => {
  for (const location of [
    { ciudad: "Marcos Juárez, Córdoba" },
    { ciudad: "Villa María", direccion: "Av. Alem 100, Villa María, Córdoba, Argentina" },
  ]) {
    assert.match(href({ ...workshop, ...location }).searchParams.get("text"), /En Córdoba podemos ir a tu taller/);
  }
});

test("the button used by the map and lead list opens a preview, never submits a message", () => {
  const markup = renderToStaticMarkup(createElement(WhatsAppButton, workshop));
  assert.match(markup, /<a href="https:\/\/wa.me\/5493510000000\?text=/);
  assert.match(markup, /CAR%20CHECK/);
  assert.match(markup, /target="_blank"/);
  assert.doesNotMatch(markup, /<form|<button/);
  assert.equal(renderToStaticMarkup(createElement(WhatsAppButton, { ...workshop, whatsapp: null })), "");
});

test("non-workshop drafts keep stored > embedded > default precedence and validation", () => {
  const clinic = { ...workshop, rubro: "clinicas" };
  assert.equal(href(clinic).searchParams.get("text"), workshop.mensaje);
  assert.equal(href({ ...clinic, mensaje: null }).searchParams.get("text"), "plantilla desactualizada");
  assert.match(href({ ...clinic, mensaje: null, whatsapp: "+5493510000000" }).searchParams.get("text"), /Dentalogic/);
  assert.doesNotMatch(href({ ...clinic, rubro: "minorista", mensaje: null, whatsapp: "+5493510000000" }).searchParams.get("text"), /CAR CHECK|Dentalogic/);
  assert.equal(draftWhatsAppLink({ ...workshop, whatsapp: "https://example.org/5493510000000" }), null);
});
