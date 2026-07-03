-- lAzI Supabase schema. Run this in the Supabase SQL editor,
-- then set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.

create extension if not exists "pgcrypto";

create table if not exists lectures (
  id          uuid primary key default gen_random_uuid(),
  video_url   text not null,
  video_title text not null,
  platform    text not null default 'generic',
  created_at  timestamptz not null default now()
);

create index if not exists lectures_video_url_idx on lectures (video_url);

create table if not exists saved_notes (
  id           uuid primary key default gen_random_uuid(),
  lecture_id   uuid not null references lectures (id) on delete cascade,
  "timestamp"  double precision not null default 0,
  question     text not null,
  answer       text not null,
  note_content text not null,
  tags         text[] not null default '{}',
  is_synced    boolean not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists saved_notes_lecture_idx on saved_notes (lecture_id);
