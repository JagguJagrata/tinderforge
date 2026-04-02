create extension if not exists "pgcrypto";

create table if not exists profiles (
  user_id uuid primary key,
  name text not null default '',
  bio text not null default '',
  age int not null check (age >= 18),
  gender text not null default '',
  location text not null default '',
  latitude numeric,
  longitude numeric,
  interests text[] not null default '{}',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists profile_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  image_url text not null,
  image_key text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists likes (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null,
  to_user_id uuid not null,
  direction text not null check (direction in ('like', 'pass')),
  created_at timestamptz not null default now(),
  check (from_user_id <> to_user_id),
  unique (from_user_id, to_user_id)
);

create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid not null,
  user2_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user1_id, user2_id)
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  sender_id uuid not null,
  content text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_location on profiles (latitude, longitude);
create index if not exists idx_likes_from_user on likes (from_user_id);
create index if not exists idx_likes_to_user on likes (to_user_id);
create index if not exists idx_matches_user1 on matches (user1_id);
create index if not exists idx_matches_user2 on matches (user2_id);
create index if not exists idx_messages_match_created on messages (match_id, created_at);

-- RLS helpers and policies
create or replace function auth_user_id() returns uuid as $$
  select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid;
$$ language sql stable;

alter table profiles enable row level security;
alter table profile_photos enable row level security;
alter table likes enable row level security;
alter table matches enable row level security;
alter table messages enable row level security;

drop policy if exists profiles_self on profiles;
create policy profiles_self on profiles
  using (user_id = auth_user_id())
  with check (user_id = auth_user_id());

drop policy if exists profile_photos_owner on profile_photos;
create policy profile_photos_owner on profile_photos
  using (user_id = auth_user_id())
  with check (user_id = auth_user_id());

drop policy if exists likes_owner on likes;
create policy likes_owner on likes
  using (from_user_id = auth_user_id() or to_user_id = auth_user_id())
  with check (from_user_id = auth_user_id() and from_user_id <> to_user_id);

drop policy if exists matches_participant on matches;
create policy matches_participant on matches
  using (user1_id = auth_user_id() or user2_id = auth_user_id())
  with check (user1_id = auth_user_id() or user2_id = auth_user_id());

drop policy if exists messages_participants on messages;
create policy messages_participants on messages
  using (
    exists (
      select 1
      from matches m
      where m.id = messages.match_id
        and (m.user1_id = auth_user_id() or m.user2_id = auth_user_id())
    )
  )
  with check (
    sender_id = auth_user_id()
    and exists (
      select 1
      from matches m
      where m.id = messages.match_id
        and (m.user1_id = auth_user_id() or m.user2_id = auth_user_id())
    )
  );
