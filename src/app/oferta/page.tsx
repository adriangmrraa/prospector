import {
  MessageCircle, ExternalLink, ShieldCheck, Zap, Clock, Smartphone,
  CalendarCheck, Headphones, TrendingUp, Users, HeartPulse,
  Sparkles, Bot, BarChart3, Mic, FileText, DollarSign,
  CheckCircle2, Send, LogIn,
} from "lucide-react";

function waUrl(phone: string, text: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

const waMessages = [
  "Hola! Quiero sacar un turno para una consulta general",
  "Buenas! Necesito un turno para hacerme una limpieza dental",
  "Hola! Quisiera agendar una consulta para la semana que viene",
  "Buenas! Me gustaria sacar turno para una consulta, gracias",
  "Hola! Necesito un turno lo antes posible para una urgencia",
  "Buenas! Quiero agendar un turno para un tratamiento de conducto",
];

// Rotacion diaria para los botones de prospeccion (CTA + final → TORA)
function getAgentWaUrls(phone: string): { cta: string; final: string } {
  const dayOffset = new Date().getDate();
  return {
    cta: waUrl(phone, waMessages[dayOffset % waMessages.length]),
    final: waUrl(phone, waMessages[(dayOffset + 1) % waMessages.length]),
  };
}

const REGISTER_URL = "https://dentalogic.tech/registro";

export default function OfertaPage() {
  const ownerNumber = "5493704868421";
  const agentNumber = "5493704706902";
  const ownerMsg = "Hola! Vengo de la pagina de Dentalogic, me interesa el software de gestion para mi clinica";
  const headerUrl = waUrl(ownerNumber, ownerMsg);
  const agentUrls = getAgentWaUrls(agentNumber);

  return (
    <div className="min-h-screen bg-grid-pattern">
      {/* Header */}
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <span className="text-white text-xs font-bold">D</span>
            </div>
            <span className="text-sm font-semibold">Dentalogic</span>
          </div>
          <a
            href={headerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 px-3 py-1.5 rounded-full hover:bg-green-100 dark:hover:bg-green-500/20 transition-colors"
          >
            ¿Dudas? Chateá acá
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        {/* ─── Hero ─────────────────────────────────────────────── */}
        <section className="text-center mb-16 sm:mb-24">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-xl shadow-brand-500/25 mb-6">
            <Bot className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight mb-4">
            Conocé{" "}
            <span className="bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">
              Dentalogic
            </span>
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-8">
            El asistente de IA que atiende pacientes, agenda turnos y gestiona tu
            clínica dental <strong className="text-foreground">24/7</strong>.
            Tu equipo se enfoca en atender, nosotros nos encargamos del resto.
          </p>

          {/* CTAs directos */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
            <a
              href={agentUrls.cta}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg shadow-green-500/25 hover:shadow-green-500/35 transition-all duration-200 w-full sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" />
              Probar el agente por WhatsApp
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <a
              href={REGISTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-brand-500 to-brand-700 hover:from-brand-600 hover:to-brand-800 shadow-lg shadow-brand-500/25 hover:shadow-brand-500/35 transition-all duration-200 w-full sm:w-auto"
            >
              <Zap className="h-4 w-4" />
              Crear mi cuenta gratis
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
          </div>

          {/* Metricas rápidas */}
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            {[
              { value: "1 mes", label: "de plan Pro gratis" },
              { value: "US$ 20", label: "de crédito de IA incluido" },
              { value: "24/7", label: "atención automática" },
              { value: "0", label: "tarjeta requerida" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl sm:text-3xl font-black text-brand-500">{value}</div>
                <div className="text-xs text-muted-foreground mt-0.5 whitespace-nowrap">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ─── Cómo funciona ────────────────────────────────────── */}
        <section className="mb-16 sm:mb-24">
          <div className="rounded-2xl border border-border/60 bg-card p-6 sm:p-10">
            <h2 className="text-lg sm:text-xl font-bold text-center mb-8">
              Empezás en 3 pasos
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                {
                  step: "1",
                  title: "Creás tu clínica",
                  desc: "Alta self-service desde el registro: usuario, clínica y equipo. Sin instalar nada.",
                },
                {
                  step: "2",
                  title: "Conectás tus canales",
                  desc: "WhatsApp, Instagram o Facebook. TORA empieza a atender con tus servicios y precios.",
                },
                {
                  step: "3",
                  title: "La IA trabaja sola",
                  desc: "Responde, agenda y confirma turnos 24/7. Vos ves todo desde el panel.",
                },
              ].map(({ step, title, desc }) => (
                <div key={step} className="text-center">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-500 text-white font-black text-lg mb-3">
                    {step}
                  </div>
                  <h3 className="text-sm font-bold mb-1.5">{title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── TORA: CHATEA CON TU INFORMACIÓN ─────────────────── */}
        <section className="mb-16 sm:mb-24">
          <div className="text-center mb-10 sm:mb-14">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-500/10 mb-4">
              <MessageCircle className="h-6 w-6 text-brand-500" />
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight mb-3">
              TORA chatea con <span className="text-brand-500">tu</span> información
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
              No es un chatbot genérico: conoce tus servicios, precios, agenda
              real, promociones y las preguntas frecuentes de tus pacientes.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {[
              {
                icon: CalendarCheck,
                title: "Agenda turnos al instante",
                desc: "El paciente consulta disponibilidad y agenda sin hablar con nadie. TORA conoce la agenda real, horarios por profesional y sedes.",
              },
              {
                icon: Headphones,
                title: "Responde consultas 24/7",
                desc: "Precios, horarios, promociones, direcciones, formas de pago. Todo lo que preguntan mil veces, al instante y desde tu base de conocimientos.",
              },
              {
                icon: Smartphone,
                title: "Atención omnicanal",
                desc: "WhatsApp, Instagram y Facebook Messenger. Un mismo asistente y un mismo cerebro en todos los canales donde están tus pacientes.",
              },
              {
                icon: HeartPulse,
                title: "Triaje clínico inteligente",
                desc: "El paciente describe sus síntomas y TORA clasifica la urgencia, prioriza atención y deriva al profesional indicado.",
              },
              {
                icon: TrendingUp,
                title: "Atribución de Meta Ads",
                desc: "Sabés qué aviso de Instagram o Facebook trajo a cada paciente. TORA saluda mencionando el aviso y activa el flujo de la campaña.",
              },
              {
                icon: ShieldCheck,
                title: "Verifica pagos con IA",
                desc: "El paciente envía el comprobante por WhatsApp y TORA verifica monto y titular, y lo asocia al turno. Sin revisión manual.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-border/60 bg-card p-6 sm:p-7"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-500/10 shrink-0">
                    <Icon className="h-5 w-5 text-brand-500" />
                  </div>
                  <h3 className="text-base font-bold">{title}</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          {/* Extras de la versión actual */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {[
              "Anamnesis digital por voz",
              "Recordatorios automáticos",
              "Confirmación y reprogramación de turnos",
              "Campañas y playbooks",
            ].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-card border border-border/60 px-3 py-1.5 rounded-full"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-500" />
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* ─── NOVA: AGENTE INTERNO POR VOZ ────────────────────── */}
        <section className="mb-16 sm:mb-24">
          <div className="rounded-2xl border border-border/60 bg-gradient-to-br from-brand-600/5 via-transparent to-indigo-900/5 p-8 sm:p-12">
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-500/10 mb-4">
                <Mic className="h-6 w-6 text-brand-500" />
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight mb-3">
                Nova: tu asistente interno por voz
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
                Mientras TORA atiende a tus pacientes, Nova trabaja con tu equipo.
                Un copiloto de voz que ejecuta tareas clínicas y administrativas
                con solo hablar.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {[
                {
                  icon: Mic,
                  title: "Registrá evoluciones hablando",
                  desc: '"Nova, registrá una evolución de control para Sofía Martínez — ajuste de ortodoncia, próxima cita en 4 semanas." Nova lo escribe en la historia clínica. Sin tipear.',
                },
                {
                  icon: DollarSign,
                  title: "Presupuestos con un audio",
                  desc: '"Nova, prepará un presupuesto para Juan Pérez con la limpieza y el blanqueamiento." Arma el plan, genera el PDF y lo envía por WhatsApp al paciente.',
                },
                {
                  icon: FileText,
                  title: "Historia clínica al instante",
                  desc: '"Nova, mostrame el historial de María López" — tratamientos, imágenes, recetas y odontograma en segundos. Sin buscar carpetas.',
                },
                {
                  icon: BarChart3,
                  title: "Métricas por voz",
                  desc: '"Nova, ¿cuántos turnos tuvimos esta semana? ¿Cómo rindió el Dr. Gómez?" Consulta la base de datos y responde al instante con datos reales.',
                },
              ].map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-border/60 bg-card p-6 sm:p-7"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-500/10 shrink-0 mt-0.5">
                      <Icon className="h-5 w-5 text-brand-500" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold mb-2">{title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 sm:mt-10 text-center">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10 px-4 py-2 rounded-full">
                <Sparkles className="h-3.5 w-3.5" />
                50+ herramientas por voz — odontograma, pacientes, turnos, facturación, staff y más
              </div>
            </div>
          </div>
        </section>

        {/* ─── CTA Cards ──────────────────────────────────────────── */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-16 sm:mb-24">
          {/* WhatsApp - Demo Agent */}
          <div className="relative group">
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-green-400/30 to-emerald-600/30 blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative h-full rounded-2xl border border-border/60 bg-card p-6 sm:p-8 flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-green-50 dark:bg-green-500/10">
                  <MessageCircle className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Agente IA</h2>
                  <p className="text-sm text-muted-foreground">Probá la atención como paciente</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-1">
                Chateá con TORA como si fueras paciente de una clínica demo.
                Agendá un turno, consultá precios y disponibilidad.
              </p>
              <a
                href={agentUrls.cta}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg shadow-green-500/25 hover:shadow-green-500/35 transition-all duration-200"
              >
                <MessageCircle className="h-4 w-4" />
                Hablar con el agente IA
                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
              </a>
            </div>
          </div>

          {/* Registro */}
          <div className="relative group">
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-brand-400/30 to-brand-600/30 blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative h-full rounded-2xl border border-border/60 bg-card p-6 sm:p-8 flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-500/10">
                  <Zap className="h-6 w-6 text-brand-500" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Crear cuenta</h2>
                  <p className="text-sm text-muted-foreground">Probá la plataforma completa</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-1">
                Registrate y explorá todo: agenda, pacientes, finanzas, canales
                y los agentes. 1 mes de plan Pro gratis con US$ 20 de crédito
                de IA. Sin tarjeta.
              </p>
              <a
                href={REGISTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-brand-500 to-brand-700 hover:from-brand-600 hover:to-brand-800 shadow-lg shadow-brand-500/25 hover:shadow-brand-500/35 transition-all duration-200"
              >
                <Zap className="h-4 w-4" />
                Ir al registro
                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
              </a>
            </div>
          </div>

          {/* Telegram - Asistente Interno */}
          <div className="relative group">
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-sky-400/30 to-blue-600/30 blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative h-full rounded-2xl border border-border/60 bg-card p-6 sm:p-8 flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-500/10">
                  <Send className="h-6 w-6 text-sky-500" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Nova — Asistente Interno</h2>
                  <p className="text-sm text-muted-foreground">Productividad del equipo por voz</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-1">
                Conocé Nova por Telegram: registra evoluciones, prepara
                presupuestos, accede a la historia clínica y consulta métricas —
                todo hablando.
              </p>
              <a
                href="https://web.telegram.org/k/#@demodentalsbot"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 shadow-lg shadow-sky-500/25 hover:shadow-sky-500/35 transition-all duration-200"
              >
                <Send className="h-4 w-4" />
                Hablar con Nova
                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
              </a>
              <p className="text-xs text-muted-foreground mt-3 text-center">
                Requiere usuario aprobado en Telegram. Consultá con tu asesor comercial.
              </p>
            </div>
          </div>
        </section>

        {/* ─── Impacto real ────────────────────────────────────────── */}
        <section className="mb-16 sm:mb-24">
          <div className="rounded-2xl border border-border/60 bg-gradient-to-br from-brand-600/5 via-transparent to-brand-800/5 p-8 sm:p-12">
            <div className="text-center mb-10">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight mb-3">
                El impacto en tu clínica
              </h2>
              <p className="text-sm text-muted-foreground max-w-lg mx-auto">
                Lo que cambia cuando Dentalogic atiende por vos:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
              {[
                {
                  icon: Users,
                  stat: "40+ hs/sem",
                  label: "que tu recepción recupera",
                  desc: "Entre 80 y 120 mensajes por día que TORA responde solo: agenda, consultas, reprogramaciones.",
                },
                {
                  icon: TrendingUp,
                  stat: "2.5x más",
                  label: "turnos agendados sin esfuerzo",
                  desc: "Respuesta instantánea 24/7. Nunca perdés un paciente porque el teléfono sonaba ocupado o era fuera de horario.",
                },
                {
                  icon: Clock,
                  stat: "60% menos",
                  label: "ausentismo en turnos",
                  desc: "Recordatorios automáticos con confirmación por WhatsApp: confirman o cancelan a tiempo y el turno se reasigna.",
                },
              ].map(({ icon: Icon, stat, label, desc }) => (
                <div key={label} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-500/10 mb-4">
                    <Icon className="h-6 w-6 text-brand-500" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-brand-500 mb-1">{stat}</div>
                  <div className="text-xs font-semibold text-foreground/70 uppercase tracking-wider mb-3">{label}</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Pensado para ─────────────────────────────────────────── */}
        <section className="mb-16 sm:mb-24">
          <h2 className="text-xl sm:text-2xl font-bold text-center mb-8 sm:mb-12">
            Pensado para
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                title: "Clínicas odontológicas",
                items: [
                  "Múltiples consultorios",
                  "Varios profesionales",
                  "Recepción centralizada",
                ],
              },
              {
                title: "Consultorios individuales",
                items: [
                  "Odontólogo solo con su asistente",
                  "Sin personal administrativo",
                  "Quiere automatizar todo",
                ],
              },
              {
                title: "Cadenas y franquicias",
                items: [
                  "Gestión centralizada",
                  "Métricas por sucursal",
                  "Marca unificada",
                ],
              },
            ].map(({ title, items }) => (
              <div
                key={title}
                className="rounded-2xl border border-border/60 bg-card p-6 sm:p-8"
              >
                <h3 className="text-base font-bold mb-4">{title}</h3>
                <ul className="space-y-2">
                  {items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ─── CTA final ──────────────────────────────────────────────── */}
        <section className="text-center">
          <div className="rounded-2xl border border-border/60 bg-gradient-to-br from-brand-600/5 via-transparent to-brand-800/5 p-8 sm:p-12">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 mb-4">
              <ShieldCheck className="h-6 w-6 text-emerald-500" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold mb-2">
              ¿Listo para verlo en acción?
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6 leading-relaxed">
              Primero chateá con TORA para experimentar la atención automatizada.
              Después creá tu cuenta y explorá la plataforma con libertad.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={agentUrls.final}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg shadow-green-500/25 hover:shadow-green-500/35 transition-all duration-200 w-full sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                Chatear con TORA
                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
              </a>
              <a
                href={REGISTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-foreground bg-muted hover:bg-muted/80 border border-border/60 transition-all duration-200 w-full sm:w-auto"
              >
                <LogIn className="h-4 w-4" />
                Crear mi cuenta
                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
              </a>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-16 sm:mt-24 text-center text-xs text-muted-foreground border-t border-border/60 pt-6">
          <p>
            Página de presentación de{" "}
            <span className="font-semibold text-foreground">Dentalogic</span>.
            El agente de WhatsApp simula la atención de una clínica demo; el
            registro es self-service y sin tarjeta.
          </p>
        </footer>
      </main>
    </div>
  );
}
