import { businessWebsiteUrl, publicSocialUrl } from "./lead-social";
import { normalizeLeadRubro } from "./lead-rubros";

export function validateLeadIntake(form: FormData) {
  const val = (key: string) => String(form.get(key) ?? "").trim();
  const nombre = val("nombre"), ciudad = val("ciudad"), direccion = val("direccion");
  if (nombre.length < 3 || nombre.length > 300 || !ciudad || ciudad.length > 200 || direccion.length > 500)
    return { error: "Revisá el nombre, la localidad y la dirección." } as const;
  const rubro = normalizeLeadRubro(val("rubro"));
  if (!rubro) return { error: "Ingresá un rubro válido." } as const;
  const rawPhone = val("telefono");
  const phone = rawPhone.replace(/[\s()-]/g, "");
  if (phone && !/^\+[1-9]\d{7,14}$/.test(phone))
    return { error: "Usá el teléfono con código internacional, por ejemplo +54." } as const;
  const waValue = val("whatsapp");
  let wa: string | null = null;
  if (waValue) {
    try {
      const u = new URL(waValue);
      if (u.protocol !== "https:" || u.host !== "wa.me" || u.username || u.password || !/^\/[1-9]\d{7,14}\/?$/.test(u.pathname)) throw new Error();
      wa = `https://wa.me/${u.pathname.replaceAll("/", "")}`;
    } catch { return { error: "Ingresá el enlace público https://wa.me/número." } as const; }
  }
  const rawSource = val("fuente");
  if (rawSource) {
    try {
      const u = new URL(rawSource);
      if (!["http:", "https:"].includes(u.protocol) || u.username || u.password || rawSource.length > 1000) throw new Error();
    } catch { return { error: "La fuente tiene que ser un enlace público HTTP o HTTPS." } as const; }
  }
  const rawWebsite = val("website");
  const website = businessWebsiteUrl(rawWebsite);
  if (rawWebsite && (!website || rawWebsite.length > 500))
    return { error: "Ingresá un sitio web válido; los perfiles van en su campo de red social." } as const;
  const rawInstagram = val("instagram"), rawFacebook = val("facebook"), rawTiktok = val("tiktok");
  const instagram = publicSocialUrl("instagram", rawInstagram, false), facebook = publicSocialUrl("facebook", rawFacebook, false);
  const tiktok = publicSocialUrl("tiktok", rawTiktok, false);
  if ((rawInstagram && !instagram) || (rawFacebook && !facebook) || (rawTiktok && !tiktok))
    return { error: "Usá enlaces públicos directos al perfil de Instagram, Facebook o TikTok; no publicaciones ni enlaces cortos." } as const;
  if (wa && !rawSource) return { error: "Agregá la fuente que publica el WhatsApp." } as const;
  const rawLat = val("lat").replace(",", "."), rawLng = val("lng").replace(",", ".");
  const lat = Number(rawLat), lng = Number(rawLng);
  const isDecimal = (s: string) => /^-?\d+(\.\d{1,7})?$/.test(s);
  if ((rawLat || rawLng) && (!isDecimal(rawLat) || !isDecimal(rawLng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || !rawSource || !direccion))
    return { error: "Para el GPS ingresá ambas coordenadas válidas, la dirección y su fuente." } as const;
  return { data: { nombre, ciudad, rubro, direccion: direccion || null, telefono: phone || null,
    website, instagram, facebook, tiktok, scrapedWhatsapp: wa, lat: rawLat || null, lng: rawLng || null,
    mapsUrl: rawLat ? `https://www.google.com/maps/search/?api=1&query=${lat}%2C${lng}` : null,
    scrapedDescription: rawSource ? `Fuente: ${rawSource}` : null,
  } } as const;
}
