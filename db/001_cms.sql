create table if not exists cms_document (
 id text primary key,
 kind text not null check(kind in ('post','category','iklan','slideshow','prestasi','page')),
 draft jsonb not null,
 published jsonb,
 revision int not null default 1 check(revision>0),
 updated_at timestamptz not null default now(),
 published_at timestamptz,
 updated_by text,
 check(jsonb_typeof(draft)='object'),
 check(published is null or jsonb_typeof(published)='object')
);
create unique index if not exists cms_published_slug on cms_document ((published->>'slug')) where kind='post' and published is not null;
create index if not exists cms_kind_updated on cms_document(kind,updated_at desc);
create table if not exists cms_revision (
 document_id text not null references cms_document(id),
 revision int not null,
 snapshot jsonb not null,
 actor text,
 action text not null,
 created_at timestamptz not null default now(),
 primary key(document_id,revision)
);
create table if not exists cms_member (
 auth_user_id text primary key,
 role text not null check(role in ('admin','editor','author')),
 display_name text,
 active boolean not null default true
);
create table if not exists cms_media (
 id text primary key,
 filename text not null,
 content_type text not null check(content_type in ('image/jpeg','image/png','image/webp','image/gif')),
 bytes bytea not null,
 size int not null check(size>0 and size<=8388608),
 is_public boolean not null default false,
 created_at timestamptz not null default now()
);
create unique index if not exists cms_published_page_slug on cms_document ((published->>'slug')) where kind='page' and published is not null;
