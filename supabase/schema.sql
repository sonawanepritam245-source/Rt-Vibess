-- Run this once in the Supabase SQL editor (Project -> SQL Editor -> New query)
-- to set up the tables, then create two Storage buckets named "audio" and "covers"
-- (Project -> Storage -> New bucket, mark both as Public).

create table if not exists songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null,
  album text default '',
  genre text default '',
  language text default '',
  duration integer not null default 0,
  cover_url text default '',
  audio_url text not null,
  sort_order integer not null default 0,
  created_at bigint not null
);

create table if not exists playlists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cover_url text default '',
  created_at bigint not null
);

create table if not exists playlist_songs (
  playlist_id uuid not null references playlists(id) on delete cascade,
  song_id uuid not null references songs(id) on delete cascade,
  position integer not null default 0,
  primary key (playlist_id, song_id)
);

create table if not exists settings (
  key text primary key,
  value text not null
);

insert into settings (key, value) values
  ('site_name', 'RT VIBES'),
  ('logo_path', ''),
  ('tagline', 'Music Streaming')
on conflict (key) do nothing;
