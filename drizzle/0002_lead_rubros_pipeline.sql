-- Additive and rerunnable. Existing non-empty sectors and sales history remain intact.
DO $prospector_rubros$
DECLARE
  first_run boolean := NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'leads' AND column_name = 'rubro'
  );
BEGIN
  ALTER TABLE public.leads
    ADD COLUMN IF NOT EXISTS rubro varchar(80) NOT NULL DEFAULT 'sin-clasificar',
    ADD COLUMN IF NOT EXISTS pipeline_stage varchar(24) NOT NULL DEFAULT 'nuevo',
    ADD COLUMN IF NOT EXISTS next_action text,
    ADD COLUMN IF NOT EXISTS next_action_at timestamptz,
    ADD COLUMN IF NOT EXISTS pipeline_updated_at timestamptz,
    ADD COLUMN IF NOT EXISTS pipeline_notes text;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.leads'::regclass AND conname = 'leads_rubro_format_ck') THEN
    ALTER TABLE public.leads ADD CONSTRAINT leads_rubro_format_ck
      CHECK (rubro ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND rubro <> 'todos');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.leads'::regclass AND conname = 'leads_pipeline_stage_ck') THEN
    ALTER TABLE public.leads ADD CONSTRAINT leads_pipeline_stage_ck
      CHECK (pipeline_stage IN ('nuevo','calificado','contactado','reunion','propuesta','ganado','perdido'));
  END IF;

  IF first_run THEN
    WITH canonical AS (
      SELECT id, translate(lower(concat_ws(' ', categoria, termino_busqueda, nombre)), 'áéíóúüñ', 'aeiouun') AS search,
        translate(lower(coalesce(categoria,'')), 'áéíóúüñ', 'aeiouun') AS source_category,
        coalesce(termino_busqueda,'') = 'Talleres de Córdoba' AS imported_workshop
      FROM public.leads
    ), classified AS (
      SELECT id, CASE
        WHEN imported_workshop OR source_category ~ 'automot|mecanica|mecanico|taller de (autos|reparacion)|rectificacion de motores'
          THEN 'talleres'
        WHEN search ~ 'odontolog|dental|dentista|ortodoncia|consultorio odont|implantolog|clinica medica|centro medico|policlinica|sanatorio'
          THEN 'clinicas'
        WHEN source_category ~ 'estetica|spa medico' THEN 'estetica'
        ELSE 'sin-clasificar'
      END AS next_rubro
      FROM canonical
    )
    UPDATE public.leads l SET rubro = c.next_rubro
    FROM classified c WHERE l.id = c.id AND l.rubro = 'sin-clasificar' AND c.next_rubro <> 'sin-clasificar';
  END IF;

  CREATE INDEX IF NOT EXISTS leads_rubro_idx ON public.leads (rubro);
  CREATE INDEX IF NOT EXISTS leads_pipeline_stage_next_at_idx ON public.leads (pipeline_stage, next_action_at);
  CREATE INDEX IF NOT EXISTS lead_visits_lead_id_idx ON public.lead_visits (lead_id);
END
$prospector_rubros$;
