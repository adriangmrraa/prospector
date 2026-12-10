"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Camera, Clock, Globe, Mail, MapPin, Music2, Navigation, Phone, Star, Users, X } from "lucide-react";
import type { getLeadsWithCoords } from "@/app/actions/leads";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { publicWebUrl } from "@/lib/lead-contact";
import { leadPublicChannels } from "@/lib/lead-social";
import { PIPELINE_STAGES } from "@/lib/lead-pipeline";
import { formatLeadRubro } from "@/lib/lead-rubros";

type MapLead = Omit<Awaited<ReturnType<typeof getLeadsWithCoords>>[number], "lat" | "lng"> & {
  lat: number;
  lng: number;
};

const actionStyle = "inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-xl border border-border px-3 py-2 text-center text-sm font-semibold hover:bg-muted";

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <h3 className="text-xs font-semibold text-muted-foreground">{label}</h3>
      <div className="text-sm leading-relaxed [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}

export function MapLeadSheet({ lead, onDismiss }: { lead: MapLead; onDismiss: () => void }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const headingId = useId();

  useEffect(() => {
    if (sheet.current && !sheet.current.open) {
      sheet.current.showModal();
      closeButton.current?.focus({ preventScroll: true });
    }
  }, []);

  const { website, instagram, facebook, tiktok } = leadPublicChannels(lead);
  const socialLinks = [
    { label: "Instagram", href: instagram, Icon: Camera },
    { label: "Facebook", href: facebook, Icon: Users },
    { label: "TikTok", href: tiktok, Icon: Music2 },
  ];
  const maps = publicWebUrl(lead.mapsUrl);
  const email = lead.scrapedEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.scrapedEmail) ? lead.scrapedEmail : null;
  const phone = lead.telefono?.replace(/[^+0-9]/g, "");
  const area = [lead.barrio, lead.ciudad].filter(Boolean).join(", ");
  const stage = PIPELINE_STAGES.find(([id]) => id === lead.pipelineStage)?.[1] ?? "Nuevo";

  return (
    <dialog
      ref={sheet}
      aria-labelledby={headingId}
      onCancel={(event) => { event.preventDefault(); onDismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onDismiss(); }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none overflow-hidden rounded-t-2xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/30 sm:inset-y-0 sm:right-5 sm:left-auto sm:my-auto sm:w-[25rem] sm:rounded-2xl"
    >
      <div className="flex max-h-[min(82dvh,46rem)] flex-col sm:max-h-[min(calc(100dvh-2.5rem),46rem)]">
        <header className="flex shrink-0 items-start gap-3 border-b border-border px-4 pt-3 pb-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">{formatLeadRubro(lead.rubro)}</p>
            <h2 id={headingId} className="mt-0.5 text-lg leading-snug font-bold [overflow-wrap:anywhere]">
              {lead.nombre}
            </h2>
            {(lead.categoria || lead.rating) && (
              <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-muted-foreground [overflow-wrap:anywhere]">
                {lead.categoria && <span>{lead.categoria}</span>}
                {lead.rating && (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Star aria-hidden="true" className="size-3.5 shrink-0 fill-amber-400 text-amber-500" />
                    <span className="font-semibold text-foreground">{lead.rating}</span>
                    {lead.cantReviews != null && <span>({lead.cantReviews} reseñas)</span>}
                  </span>
                )}
              </div>
            )}
          </div>
          <button ref={closeButton} type="button" onClick={onDismiss} aria-label="Cerrar ficha"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground">
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>

        <div role="region" aria-label="Datos del prospecto" tabIndex={0}
          className="min-h-0 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 focus-visible:outline-2 focus-visible:outline-inset sm:px-5">
          <Detail label="Ubicación">
            {(lead.direccion || area) && (
              <div className="flex items-start gap-2">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  {lead.direccion && <p className="font-medium">{lead.direccion}</p>}
                  {area && <p className="text-muted-foreground">{area}</p>}
                </div>
              </div>
            )}
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">{lead.lat.toFixed(5)}, {lead.lng.toFixed(5)}</p>
          </Detail>

          {lead.servicios && <Detail label="Servicios publicados">{lead.servicios}</Detail>}

          <div className="rounded-xl border border-border bg-muted/50 p-3">
            <Detail label="Seguimiento comercial">
              <p className="font-semibold">{stage}</p>
              {lead.nextAction && <p className="mt-1 text-muted-foreground">Próximo paso: {lead.nextAction}</p>}
            </Detail>
          </div>

          {lead.horarios && (
            <details className="rounded-xl border border-border px-3 text-sm">
              <summary className="min-h-11 cursor-pointer py-3 font-medium">
                <Clock aria-hidden="true" className="mr-1.5 inline size-4 text-muted-foreground" />Horarios
              </summary>
              <p className="pb-3 whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">{lead.horarios}</p>
            </details>
          )}

          {(phone || email || maps) && (
            <div className="flex flex-wrap gap-2">
              {phone && <a className={actionStyle} href={`tel:${phone}`}><Phone aria-hidden="true" className="size-4 shrink-0" />{lead.telefono}</a>}
              {email && <a className={actionStyle} href={`mailto:${email}`}><Mail aria-hidden="true" className="size-4 shrink-0" />Correo</a>}
              {maps && <a className={actionStyle} href={maps} target="_blank" rel="noopener noreferrer"><Navigation aria-hidden="true" className="size-4 shrink-0" />Cómo llegar</a>}
            </div>
          )}
        </div>

        <footer className="flex shrink-0 flex-col gap-2 border-t border-border px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
          {website ? (
            <a className={actionStyle} href={website} target="_blank" rel="noopener noreferrer">
              <Globe aria-hidden="true" className="size-4 shrink-0" />
              Sitio web
              <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
            </a>
          ) : (
            <p className="flex min-h-6 items-center justify-center gap-2 text-center text-xs text-muted-foreground">
              <Globe aria-hidden="true" className="size-4 shrink-0" />
              No se encontró web
            </p>
          )}
          <ul aria-label="Redes sociales" className="grid grid-cols-3 gap-1.5">
            {socialLinks.map(({ label, href, Icon }) => (
              <li key={label} className="min-w-0">
                {href ? (
                  <a className="flex min-h-11 h-full items-center justify-center gap-1 rounded-lg border border-border px-1 py-1.5 text-xs font-semibold hover:bg-muted"
                    href={href} target="_blank" rel="noopener noreferrer">
                    <Icon aria-hidden="true" className="size-3.5 shrink-0" />{label}
                  </a>
                ) : (
                  <span className="flex min-h-11 h-full items-center justify-center rounded-lg bg-muted/40 px-1 py-1 text-center text-xs leading-tight text-muted-foreground">
                    No se encontró {label}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <WhatsAppButton whatsapp={lead.scrapedWhatsapp} mensaje={lead.mensajeWhatsapp}
              nombre={lead.nombre} rubro={lead.rubro} ciudad={lead.ciudad} direccion={lead.direccion} className="flex-1 shrink-0 justify-center whitespace-nowrap" />
            <Link className={`${actionStyle} flex-1 whitespace-nowrap`} href={`/leads/${lead.id}`}>
              Ver ficha <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
