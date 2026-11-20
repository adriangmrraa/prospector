import type { Metadata } from "next";

/**
 * Layout limpio para la landing de /oferta.
 * No hereda el Navbar de Prospector ni el wrapper <main> del root layout.
 */

export const metadata: Metadata = {
  title: "Dentalogic — IA para clínicas dentales",
  description:
    "TORA atiende pacientes y agenda turnos 24/7 por WhatsApp, Instagram y Facebook. Nova ejecuta tareas clínicas por voz. Probá el plan Pro 1 mes gratis.",
};

export default function OfertaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
