create table if not exists comments (
  id text primary key,
  person_id text,
  person_name text,
  author_name text not null,
  relationship text not null default '',
  message text not null,
  status text not null default 'visible',
  created_at timestamptz not null default now(),
  ip_hash text not null default ''
);

create table if not exists comment_files (
  id text primary key,
  comment_id text not null references comments(id) on delete cascade,
  filename text not null,
  content_type text not null,
  size_bytes integer not null,
  data bytea not null
);

create index if not exists comments_created_at_idx on comments (created_at desc);
create index if not exists comments_person_id_idx on comments (person_id);
create index if not exists comments_ip_hash_created_idx on comments (ip_hash, created_at desc);
