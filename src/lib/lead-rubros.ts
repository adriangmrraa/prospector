export const UNCLASSIFIED_RUBRO = "sin-clasificar";

const labels = new Map([
  ["clinicas", "Clínicas"],
  ["talleres", "Talleres"],
  [UNCLASSIFIED_RUBRO, "Sin clasificar"],
]);

export function normalizeLeadRubro(input: string): string | null {
  const slug = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!slug || slug.length > 80 || slug === "todos") return null;
  if (slug === "clinica") return "clinicas";
  if (slug === "taller") return "talleres";
  return slug;
}

export function formatLeadRubro(slug: string): string {
  return labels.get(slug) ?? slug.split("-").filter(Boolean)
    .map((word, index) => index ? word : word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getActiveRubro(
  value: string | string[] | undefined,
  options: readonly string[],
): string | undefined {
  if (typeof value !== "string" || !options.includes(value)) return undefined;
  return value;
}
