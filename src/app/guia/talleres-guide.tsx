import type { ReactNode } from "react";
import Link from "next/link";
import { formatLeadRubro } from "@/lib/lead-rubros";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3 rounded-xl border bg-card p-4 sm:p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed">{children}</div>
    </section>
  );
}

const contents = [
  ["taller-oferta", "Qué vendemos"],
  ["taller-cliente", "A quién buscar"],
  ["taller-angulos", "Ángulos CAR CHECK"],
  ["taller-calificar", "Cómo calificar"],
  ["taller-alcance", "Alcance y entrega"],
  ["taller-objeciones", "Objeciones"],
  ["taller-pipeline", "Seguimiento"],
];

const objections = [
  ["Ya tengo scanner.", "¿Qué trabajo concreto no podés cerrar hoy con ese equipo? Si tu cobertura ya es suficiente, no te conviene comprar otra herramienta."],
  ["El distribuidor me actualiza.", "Buenísimo. Nosotros complementamos eso con puesta a punto, práctica con tu equipo y un procedimiento documentado. La licencia sigue por el canal autorizado."],
  ["No sé si toma los autos que hago.", "Antes de cotizar verificamos marcas, modelos, años y funciones requeridas contra documentación oficial. Lo que no se pueda confirmar queda expresamente fuera del alcance."],
  ["En internet consigo un pack más barato.", "No instalamos programas alterados ni revendemos accesos sin permiso. La diferencia está en que el taller quede operativo, con una instalación legítima, una prueba y gente que sepa usarla."],
  ["No puedo parar el taller.", "Validamos requisitos primero y agendamos una ventana corta. Si hace falta recuperación o intervención física, acordamos la visita y la contingencia antes de tocar nada."],
];

export function TalleresGuide() {
  return (
    <article className="space-y-5">
      <header className="rounded-2xl bg-gradient-to-br from-brand-700 to-indigo-950 p-6 text-white sm:p-10">
        <p className="text-sm font-medium text-brand-100">Prospector · Uso interno</p>
        <h1 className="my-2 text-3xl font-bold tracking-tight sm:text-4xl">CAR CHECK: talleres de inyección y diagnóstico</h1>
        <p className="max-w-3xl text-brand-100">
          Vendé que el taller pueda diagnosticar y resolver más trabajos con el equipo adecuado, no un pack de archivos.
        </p>
      </header>
      <nav className="flex flex-wrap gap-2 text-sm print:hidden" aria-label="Contenido de la guía de talleres">
        {contents.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-md border px-3 py-2 hover:bg-muted">{label}</a>)}
      </nav>

      <Section id="taller-oferta" title="1. Qué vendemos">
        <ol className="list-decimal space-y-2 pl-5">
          <li><strong>Actualización y puesta a punto:</strong> relevamos equipo, cuenta del taller, sistema operativo, interfaz, versiones y derecho a actualizar. Descargamos e instalamos solo desde fuentes autorizadas, según compatibilidad y licencia verificadas.</li>
          <li><strong>Implementación del servicio:</strong> si hoy deriva diagnóstico o no lo ofrece, armamos la mesa de trabajo: requisitos del equipo, instalación admitida, configuración, prueba de aceptación y proceso para recibir y documentar trabajos.</li>
          <li><strong>Software de información técnica:</strong> ofrecemos programas y documentación con licencia cuando podamos validar disponibilidad y derechos para la instalación o venta.</li>
          <li><strong>Capacitación práctica:</strong> el titular o los empleados practican con casos acordados, checklist, interpretación básica de resultados y cuándo escalar. Entregamos materiales propios o manuales técnicos con permiso de uso; no redistribuimos documentación protegida sin autorización.</li>
        </ol>
        <p><strong>Equipos para relevar:</strong> Launch, Autel y TEXA. Delphi/SPC solo cuando el producto y modelo declarados, su interfaz, la licencia y la función pedida sean compatibles y se puedan validar. No todas las series, marcas de vehículo ni funciones admiten lo mismo.</p>
      </Section>

      <Section id="taller-cliente" title="2. A quién buscar y qué dolor detectar">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Prioridad alta:</strong> talleres de inyección, electricidad automotor y diagnóstico electrónico con casos recurrentes que hoy demoran, derivan o rechazan. Buscá un dueño o jefe de taller dispuesto a probar con un caso real.</li>
          <li><strong>Segundo grupo:</strong> mecánica general y talleres multimarca que quieren empezar a cobrar diagnóstico o depender menos de terceros.</li>
          <li><strong>Señales:</strong> scanner con cobertura limitada, suscripción vencida, instalación inestable o funciones que el equipo no usa por falta de práctica. Un caso típico es no poder evaluar una falla de ABS con el flujo actual y tener que derivarla.</li>
          <li><strong>No priorizar:</strong> quien solo busca cracks, licencias compartidas, promesas de cobertura total o quien no tiene un caso ni interés en desarrollar el servicio.</li>
        </ul>
      </Section>

      <Section id="taller-angulos" title="Tres ángulos para iniciar la conversación">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Actualizarse sin frenar el taller:</strong> en Córdoba Capital podemos ir al taller, revisar el equipo y capacitar ahí al equipo de trabajo. Preguntá qué servicio le cuesta prestar con los vehículos que recibe.</li>
          <li><strong>Dejar de pedir prestado el escáner:</strong> ayudamos a elegir y configurar una opción propia según vehículos, funciones y presupuesto. No asegures ahorros ni equivalencia sin una comparación documentada.</li>
          <li><strong>Pack Promocional 2027:</strong> actualizaciones y software de información técnica según cobertura, licencias y disponibilidad. Consultá la configuración antes de indicar marcas, versiones o condiciones.</li>
        </ul>
        <p>Desde las fichas se abre un borrador en WhatsApp; el envío es manual. Invitá a responder o escribir, sin pedir comentarios públicos ni palabras clave.</p>
      </Section>

      <Section id="taller-calificar" title="3. Cómo calificar antes de cotizar">
        <ol className="list-decimal space-y-2 pl-5">
          <li>¿Qué trabajos derivaron o rechazaron el último mes? Pedí un ejemplo: vehículo, año, módulo y tarea necesaria. Registrá frecuencia y costo aproximado de derivación como estimaciones del taller, no como beneficios garantizados.</li>
          <li>¿Qué scanner o interfaz usan? Confirmá marca, modelo, versión, sistema y vigencia de la licencia. No pidas passwords ni códigos de autenticación. Las sesiones y autorizaciones las gestiona el titular.</li>
          <li>¿Qué funciones necesitan: lectura de fallas, datos en vivo, pruebas admitidas u otra función? Contrastá cada necesidad con la cobertura oficial y registrá lo confirmado, pendiente y excluido.</li>
          <li>¿Quién decide y quién lo va a usar? Coordiná un caso de prueba, una ventana que no frene el taller y si hace falta visita o se puede hacer en remoto.</li>
        </ol>
        <blockquote className="border-l-2 border-brand-500 bg-muted px-3 py-2">«¿Qué diagnóstico tuviste que derivar esta semana porque el scanner no llegaba, o porque no tenían listo el procedimiento? Si me pasás marca y modelo del equipo, primero te digo qué podemos verificar.»</blockquote>
      </Section>

      <Section id="taller-alcance" title="4. Modalidad, diferenciación y entrega">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Córdoba:</strong> proponé visita cuando haya que verificar hardware, conexión física, varios puestos o entrenar al equipo con un vehículo disponible. Acordá ubicación, responsable, duración estimada y alcance antes de salir.</li>
          <li><strong>Remoto:</strong> solo si el procedimiento autorizado lo permite, el taller tiene conexión estable y una persona presente puede operar con supervisión. El titular controla el acceso y finaliza la sesión al terminar.</li>
          <li><strong>Qué incluir en la propuesta:</strong> equipos y funciones confirmadas; instalación, capacitación, documentación y soporte por separado; dependencias del taller, exclusiones y aceptación. Licencias, renovaciones, precios y plazos solo tras validar condiciones vigentes con el proveedor y el alcance técnico. No prometer cobertura ni resultados de reparación.</li>
          <li><strong>Cómo se acepta:</strong> comprobar el funcionamiento pactado en un caso controlado, dejar registro de versión y origen autorizado, anotar limitaciones y entregar una guía breve al responsable. Nada de parches no autorizados, cuentas prestadas ni anulación de protecciones.</li>
        </ul>
      </Section>

      <Section id="taller-objeciones" title="5. Objeciones habituales">
        <dl className="space-y-3">
          {objections.map(([question, answer]) => (
            <div key={question} className="rounded-lg bg-muted p-3">
              <dt className="font-semibold">{question}</dt><dd className="mt-1">{answer}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="taller-pipeline" title="6. Seguimiento en Prospector">
        <ol className="list-decimal space-y-2 pl-5">
          <li><strong>Nuevo → calificado:</strong> registrar rubro Talleres, equipo, problema y caso; marcar calificado solo si hay necesidad concreta, responsable y compatibilidad plausible. Próximo paso: verificar función y licencia.</li>
          <li><strong>Contactado → reunión:</strong> registrá el contacto realmente hecho, el canal y qué respondió; cambiá a reunión al acordar día y hora. Próximo paso: preparar caso y confirmar modalidad.</li>
          <li><strong>Propuesta:</strong> registrá la propuesta que se presentó, alcance validado y fecha acordada para retomar. Si no hay una fecha acordada, hacé un seguimiento breve en dos o tres días hábiles y respetá un rechazo o pedido de no contactar.</li>
          <li><strong>Ganado o perdido:</strong> cerrar manualmente solo con aceptación confirmada o motivo de pérdida. Nunca marcar ganado por una respuesta, una demo o una promesa informal.</li>
        </ol>
        <p>Ejemplo de seguimiento: «Pude verificar qué funciones admite tu equipo. Me queda confirmar una antes de cotizar. ¿Me pasás el modelo exacto que figura en Ajustes?»</p>
        <Link href="/pipeline?rubro=talleres" className="font-medium underline">Ver pipeline de talleres</Link>
      </Section>
    </article>
  );
}

export function GenericGuide({ rubro }: { rubro: string }) {
  return (
    <article className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Guía comercial: {formatLeadRubro(rubro)}</h1>
        <p className="mt-1 text-muted-foreground">Este rubro todavía no tiene una oferta específica. Usá la base general y no repliques una oferta de otro sector sin validar.</p>
      </header>
      <Section id="guia-general" title="Del problema al próximo paso">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Entendé el problema operativo con un ejemplo reciente, su frecuencia, qué probó el negocio y quién decide.</li>
          <li>Definí un resultado observable y confirmá herramientas, permisos, tiempos y datos que se pueden usar. No cotices ni prometas resultados sin validar.</li>
          <li>Registrá en el pipeline lo que sucedió y proponé un próximo paso con fecha. Cerrá manualmente con evidencia de la decisión o un motivo de pérdida.</li>
        </ol>
        <Link href={{ pathname: "/pipeline", query: { rubro } }} className="font-medium underline">Ver pipeline de este rubro</Link>
      </Section>
    </article>
  );
}
