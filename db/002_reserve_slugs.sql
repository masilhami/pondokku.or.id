-- Apply in one transaction. Permanently reserve paths first published by each document.
-- statement
alter table cms_document add column if not exists reserved_slug text;
-- statement
do $$
begin
  if exists (
    select 1 from cms_revision r join cms_document d on d.id=r.document_id
    where d.kind in ('post','page') and r.action in ('publish','legacy-import') and nullif(r.snapshot->>'slug','') is not null
    group by r.document_id having count(distinct r.snapshot->>'slug')>1
  ) then raise exception 'Multiple historical published slugs; reconcile manually before migration'; end if;
  if exists (
    select 1 from cms_document d join cms_revision r on r.document_id=d.id
    where d.kind in ('post','page') and d.published is not null and r.action in ('publish','legacy-import')
      and nullif(r.snapshot->>'slug','') is not null and (d.published->>'slug') is distinct from (r.snapshot->>'slug')
  ) then raise exception 'Published and historical slug differ; reconcile manually before migration'; end if;
end $$;
-- statement
update cms_document d set reserved_slug=coalesce(d.published->>'slug',
  (select r.snapshot->>'slug' from cms_revision r where r.document_id=d.id and r.action in ('publish','legacy-import') and nullif(r.snapshot->>'slug','') is not null order by r.revision asc limit 1))
where d.kind in ('post','page') and d.reserved_slug is null;
-- statement
create unique index if not exists cms_reserved_slug on cms_document(kind,reserved_slug) where reserved_slug is not null;
-- statement
do $$
begin
 if not exists(select 1 from pg_constraint where conrelid='cms_document'::regclass and conname='cms_slug_reservation_consistent') then
 alter table cms_document add constraint cms_slug_reservation_consistent check (
  (kind not in ('post','page') and reserved_slug is null)
  or (kind in ('post','page') and (
      (reserved_slug is null and published is null)
      or (reserved_slug is not null and reserved_slug<>'' and draft->>'slug' is not distinct from reserved_slug
          and (published is null or published->>'slug' is not distinct from reserved_slug))
  ))
 );
 end if;
end $$;
-- statement
create or replace function cms_keep_reserved_slug() returns trigger language plpgsql as $$
begin
 if old.reserved_slug is not null and new.reserved_slug is distinct from old.reserved_slug then
  raise exception 'Previously published URLs are reserved' using errcode='23514';
 end if;
 return new;
end $$;
-- statement
create or replace trigger cms_keep_reserved_slug_trg before update on cms_document
for each row execute function cms_keep_reserved_slug();
