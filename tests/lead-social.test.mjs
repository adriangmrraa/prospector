import assert from "node:assert/strict";
import test from "node:test";
import { businessWebsiteUrl, leadPublicChannels, publicSocialUrl } from "../src/lib/lead-social.ts";
import { validateLeadIntake } from "../src/lib/lead-intake.ts";

test("separa el sitio propio de las redes guardadas en la columna website", () => {
  assert.deepEqual(leadPublicChannels({ website: "https://instagram.com/taller.cordoba/?igsh=xx" }), {
    website: null, instagram: "https://www.instagram.com/taller.cordoba/", facebook: null, tiktok: null,
  });
  assert.equal(leadPublicChannels({ website: "facebook.com/taller.1?mibextid=xyz" }).facebook, "https://www.facebook.com/taller.1");
  assert.equal(leadPublicChannels({ website: "https://www.tiktok.com/@taller_1" }).tiktok, "https://www.tiktok.com/@taller_1");
  assert.equal(businessWebsiteUrl("https://taller-cordoba.example/"), "https://taller-cordoba.example/");
  assert.equal(businessWebsiteUrl("https://vm.tiktok.com/abc"), null);
  assert.equal(leadPublicChannels({ website: "https://vm.tiktok.com/abc" }).tiktok, null);
});

test("elige perfiles explícitos, con fallback si un campo inválido no es un perfil", () => {
  const channels = leadPublicChannels({
    instagram: "https://instagram.com/reel/123", scrapedInstagram: "@taller.example",
    facebook: "https://facebook.com/profile.php?id=123456789&ref=abc", scrapedFacebook: "otro.publico",
    tiktok: "https://www.tiktok.com/@taller.demo?_r=1", website: "https://taller-cordoba.example",
  });
  assert.equal(channels.instagram, "https://www.instagram.com/taller.example/");
  assert.equal(channels.facebook, "https://www.facebook.com/profile.php?id=123456789");
  assert.equal(channels.tiktok, "https://www.tiktok.com/@taller.demo");
  assert.ok(channels.website);
});

test("no hace clickeables publicaciones, links de login, dominios falsos ni credenciales", () => {
  for (const [channel, value] of [
    ["instagram", "https://instagram.com.evil.example/perfil"],
    ["instagram", "https://instagram.com/accounts/login/"],
    ["instagram", "https://instagram.com/share/85"],
    ["instagram", "https://credentials:secret@instagram.com/perfil"],
    ["facebook", "https://www.facebook.com:5081/perfil"],
    ["facebook", "https://facebook.com/share/p/test"],
    ["facebook", "https://facebook.com/login.php?next=https://x.invalid"],
    ["tiktok", "https://tiktok.com/@test/video/111"],
    ["tiktok", "https://vm.tiktok.com/123"],
    ["tiktok", "javascript:alert(1)"],
  ]) assert.equal(publicSocialUrl(channel, value), null, value);
});

test("el alta guarda separadamente TikTok canonicalizado y rechaza redes en Sitio web", () => {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    nombre: "Taller demo", ciudad: "Córdoba", rubro: "Talleres", tiktok: "https://www.tiktok.com/@taller.demo?tracking=yes",
  })) form.set(key, value);
  assert.equal(validateLeadIntake(form).data?.tiktok, "https://www.tiktok.com/@taller.demo");
  form.set("website", "https://instagram.com/taller.demo");
  assert.ok(validateLeadIntake(form).error);
  form.set("website", "https://taller.example");
  form.set("instagram", "https://instagram.com.evil.example/taller");
  assert.ok(validateLeadIntake(form).error);
});
