export function publicWebUrl(input: string | null | undefined): string | null {
  if (!input?.trim()) return null;
  try {
    const clean = input.trim();
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(clean) ? clean : `https://${clean}`);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || !url.hostname.includes(".")) return null;
    return url.href;
  } catch { return null; }
}

type WhatsAppDraftInput = {
  nombre: string;
  rubro: string;
  ciudad?: string | null;
  direccion?: string | null;
  whatsapp?: string | null;
  mensaje?: string | null;
  useSavedDraft?: boolean;
};

function normalize(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/** Determine only the two names assigned to this campaign; never copy a name from arbitrary text. */
function carCheckSender(legacy?: string | null) {
  return /\b(?:soy|mi nombre es)\s+hector gonzalez\b/.test(normalize(legacy ?? ""))
    ? "Héctor González"
    : "Adrián Gamarra";
}

export function carCheckWhatsAppMessage(input: Pick<WhatsAppDraftInput, "nombre" | "ciudad" | "direccion" | "mensaje">): string {
  const name = input.nombre.trim();
  const opening = name ? `Hola, ${name}.` : "Hola, ¿cómo están?";
  const city = normalize(input.ciudad ?? "");
  const address = normalize(input.direccion ?? "");
  const provinceMarker = /,\s*(?:provincia de )?cordoba(?:,\s*argentina)?$/;
  const isCordoba = /^(?:(?:ciudad|provincia) de )?cordoba(?: capital)?$/.test(city)
    || provinceMarker.test(city)
    || provinceMarker.test(address);
  const service = "Actualizamos e instalamos software de diagnóstico compatible, vendemos software de información técnica con licencia y damos capacitación práctica.";
  const modality = isCordoba
    ? "En Córdoba podemos ir a tu taller y capacitarte ahí."
    : "Podemos revisar tu equipo a distancia y hacer la instalación remota cuando sea compatible.";
  return `${opening} Soy ${carCheckSender(input.mensaje)}, de CAR CHECK. ${service} ${modality} ¿Qué equipo usás hoy y qué te gustaría resolver?`;
}

export function draftWhatsAppLink(input: WhatsAppDraftInput): string | null {
  if (!input.whatsapp?.trim()) return null;
  const raw = input.whatsapp.trim();
  let number = "", embedded = "";
  if (/^\+?[1-9][0-9]{7,14}$/.test(raw)) number = raw.replace(/^\+/, "");
  else {
    const web = publicWebUrl(raw);
    if (!web) return null;
    const url = new URL(web);
    if (url.hostname === "wa.me") number = url.pathname.replace(/^\//, "").replace(/\/$/, "");
    else if (["api.whatsapp.com", "web.whatsapp.com"].includes(url.hostname) && /^\/send\/?$/.test(url.pathname))
      number = (url.searchParams.get("phone") ?? "").replace(/^\+/, "");
    embedded = url.searchParams.get("text")?.trim() ?? "";
  }
  if (!/^[1-9][0-9]{7,14}$/.test(number)) return null;
  const name = input.nombre.trim();
  const opening = name ? `Hola, equipo de ${name}.` : "Hola, ¿cómo están?";
  const fallback = input.rubro === "clinicas"
    ? `${opening} Les escribo de Dentalogic, un sistema para organizar la agenda y el seguimiento de turnos. ¿Podemos conversar con quien gestiona la operación para mostrarle una demo breve?`
    : `${opening} Quería consultar con quién puedo conversar sobre una propuesta para su negocio.`;
  // The current workshop campaign replaces the draft generated at click time,
  // not the stored message. Other niches retain their original precedence.
  const text = (input.rubro === "talleres" && !input.useSavedDraft
    ? carCheckWhatsAppMessage(input)
    : (input.mensaje?.trim() || embedded || fallback)).slice(0, 1600);
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
