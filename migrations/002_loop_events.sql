create table if not exists loop_events (
  id bigserial primary key,
  event text not null,
  day date,
  path text,
  source text,
  created_at timestamptz not null default now(),
  constraint loop_events_event_check check (event in ('mapa_completado', 'diario_hoy_guardado', 'vuelta_dia_siguiente'))
);

create index if not exists loop_events_event_created_idx on loop_events (event, created_at);
