export function publicWebUrl(input: string | null | undefined): string | null {
  if (!input?.trim()) return null;
  try {
    const clean = input.trim();
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(clean) ? clean : `https://${clean}`);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || !url.hostname.includes(".")) return null;
    return url.href;
  } catch { return null; }
}

export function draftWhatsAppLink(input: {
  nombre: string;
  rubro: string;
  whatsapp?: string | null;
  mensaje?: string | null;
}): string | null {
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
  const fallback = input.rubro === "talleres"
    ? `${opening} Les escribo por diagnóstico automotriz: actualizamos software autorizado, instalamos y ponemos a punto escáneres compatibles y damos capacitación práctica. ¿Coordinamos una visita breve al taller?`
    : input.rubro === "clinicas"
      ? `${opening} Les escribo de Dentalogic, un sistema para organizar la agenda y el seguimiento de turnos. ¿Podemos conversar con quien gestiona la operación para mostrarle una demo breve?`
      : `${opening} Quería consultar con quién puedo conversar sobre una propuesta para su negocio.`;
  const text = (input.mensaje?.trim() || embedded || fallback).slice(0, 1600);
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
