# Prospector

Prospector organiza prospectos por rubro y separa la gestión comercial de las visitas de campo. Usa Next.js, PostgreSQL en Neon y un mapa Leaflet.

## Cómo trabajar los leads

1. **Nutrir.** Guardá un negocio una vez. Usá una ficha pública que coincida en nombre, localidad y dirección. Conservá el teléfono publicado, el enlace directo de WhatsApp cuando consta y las coordenadas con su fuente. No uses coordenadas de centros de localidades para representar negocios ni conviertas un teléfono público en permiso de contacto.
2. **Clasificar.** Abrí una ficha y elegí **Clínicas** o **Talleres**. Podés escribir un rubro nuevo (por ejemplo, «Indumentaria»). Al guardar, el rubro pasa a estar disponible en los filtros sin tocar el esquema. Los registros sin evidencia de rubro quedan en **Sin clasificar**.
3. **Trabajar el pipeline.** Usá las etapas **Nuevo → Calificado → Contactado → Reunión → Propuesta → Ganado / Perdido**. En la ficha registrá la próxima acción, una fecha y las notas pertinentes. El tablero muestra próximos pasos, vencimientos y etapas; no envía mensajes ni marca ventas por sí solo.
4. **Planificar el recorrido.** Abrí **Mapa** y elegí el rubro. Tocá un marcador para abrir la ficha corta: muestra servicios y calificación cuando estén publicados, etapa y próximo paso, teléfono, web y un botón de WhatsApp con borrador. Tocar el pin no abre WhatsApp ni envía mensajes. Los marcadores, el encuadre y el recorrido corresponden a los prospectos con coordenadas válidas de ese conjunto. Para una visita, confirmá la dirección y la disponibilidad con el negocio.
5. **Seguimiento diario.** Revisá primero los vencidos, después los de hoy y por último los leads activos sin próximo paso. Registrá el avance real, no solo un envío o un clic. Al cerrar una oportunidad, registrá el resultado y el motivo en las notas si aporta al siguiente ciclo.

El estado de una visita no reemplaza la etapa comercial. Ningún seed o migración debe borrar visitas, sobrescribir notas comerciales ni convertir automáticamente un contacto en una venta.

## Pruebas y despliegue

```bash
npm ci
npm test
npm run typecheck
npm run build
```

Las migraciones `drizzle/0002_lead_rubros_pipeline.sql` y `drizzle/0003_lead_servicios.sql` son aditivas y se pueden volver a ejecutar. Antes de desplegar este código, aplicalas en orden a la base autorizada y comprobá los conteos antes y después, además de los rubros esperados. Ensayá primero en una rama de datos o con las fixtures locales. Para volver a la versión anterior de la app, no hace falta eliminar columnas ni romper el historial; dejalas en Neon.

Después del despliegue, con una sesión válida, probá en `/mapa` **Todos**, **Clínicas** y **Talleres**; confirmá conteos, pines y ruta. Abrí una ficha, guardá un rubro nuevo sobre un lead de prueba y revisá que aparezca en filtros. En `/pipeline`, probá un seguimiento con fecha y el cierre manual de una oportunidad demo. No uses credenciales reales en los tests ni en Git.

Para crear o rotar el usuario administrador, inyectá en el entorno `PROSPECTOR_ADMIN_PASSWORD` (al menos 16 caracteres), opcionalmente `PROSPECTOR_ADMIN_USERNAME`, y ejecutá `node --import tsx src/scripts/seed-admin.ts`. Rotá cualquier credencial anterior que se haya publicado.
