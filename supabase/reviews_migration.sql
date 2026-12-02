-- Client reviews with moderation. Run once in Supabase SQL Editor before enabling public submissions.
create table if not exists public.reviews (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(trim(name)) between 1 and 80),
 business text not null default '' check (char_length(business) <= 100),
 review_text text not null check (char_length(trim(review_text)) between 5 and 1200),
 rating smallint not null check (rating between 1 and 5),
 status text not null default 'pending' check (status in ('pending','approved')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists reviews_public_listing_idx on public.reviews(status,created_at desc);
create or replace function public.set_review_updated_at() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end; $$;
drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at before update on public.reviews for each row execute function public.set_review_updated_at();
alter table public.reviews enable row level security;
drop policy if exists "Public read approved reviews" on public.reviews;
drop policy if exists "Authenticated read reviews" on public.reviews;
drop policy if exists "Public submit pending reviews" on public.reviews;
drop policy if exists "Admins manage reviews" on public.reviews;
create policy "Public read approved reviews" on public.reviews for select to anon using (status='approved');
create policy "Authenticated read reviews" on public.reviews for select to authenticated using (status='approved' or (select public.is_admin()));
create policy "Public submit pending reviews" on public.reviews for insert to anon,authenticated with check (status='pending');
create policy "Admins manage reviews" on public.reviews for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
grant select,insert on public.reviews to anon,authenticated;
grant update,delete on public.reviews to authenticated;
