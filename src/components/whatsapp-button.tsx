"use client";

import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { draftWhatsAppLink } from "@/lib/lead-contact";

export function WhatsAppButton({ whatsapp, mensaje, nombre, rubro, ciudad, direccion, className }: {
  whatsapp?: string | null;
  mensaje?: string | null;
  nombre: string;
  rubro: string;
  ciudad?: string | null;
  direccion?: string | null;
  className?: string;
}) {
  const href = draftWhatsAppLink({ whatsapp, mensaje, nombre, rubro, ciudad, direccion });
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
      className={cn("inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-green-700 px-3 py-2 text-sm font-medium !text-white hover:bg-green-800", className)}>
      <MessageCircle className="h-4 w-4 shrink-0" />
      Abrir WhatsApp
    </a>
  );
}
