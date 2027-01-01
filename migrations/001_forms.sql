create table if not exists waitlist_signups (
  id bigserial primary key,
  email text not null,
  created_at timestamptz not null default now(),
  constraint waitlist_signups_email_key unique (email)
);

create table if not exists contact_messages (
  id bigserial primary key,
  name text not null,
  email text not null,
  ui_lang text not null,
  preferred_lang text not null,
  topic text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists map_feedback (
  id bigserial primary key,
  rating smallint not null,
  comment text not null,
  email text,
  scores jsonb,
  created_at timestamptz not null default now(),
  constraint map_feedback_rating_check check (rating between 1 and 5)
);
