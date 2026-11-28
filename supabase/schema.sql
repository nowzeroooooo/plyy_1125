-- 우리 결혼 준비 — Supabase 초기 설정
-- Supabase 대시보드 > SQL Editor 에 이 파일 전체를 붙여 넣고 Run 하세요.
-- 여러 번 실행해도 안전합니다.

-- 1) 앱에 들어올 수 있는 공용 계정 (이메일만 저장, 비밀번호는 Supabase Auth가 관리)
create table if not exists public.app_account (
  email text primary key
);
alter table public.app_account enable row level security;
revoke all on public.app_account from anon, authenticated;

create or replace function public.is_couple()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.app_account
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_couple() from public, anon;
grant execute on function public.is_couple() to authenticated;

-- 2) 데이터 표
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  groom_name text not null default '신랑',
  bride_name text not null default '신부',
  wedding_date date,
  wedding_time text not null default '',
  venue text not null default '',
  budget_total bigint not null default 0 check (budget_total >= 0),
  tasks_seeded boolean not null default false
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  category text not null default '기타',
  name text not null check (length(name) between 1 and 200),
  status text not null default '상담중' check (status in ('상담중', '계약완료')),
  total_amount bigint not null default 0 check (total_amount >= 0),
  contact text not null default '',
  memo text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid references public.vendors (id) on delete cascade,
  category text not null default '기타',
  title text not null check (length(title) between 1 and 200),
  amount bigint not null default 0 check (amount >= 0),
  due_date date,
  paid boolean not null default false,
  payer text not null default '함께' check (payer in ('함께', '신랑', '신부')),
  memo text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists payments_vendor_id_idx on public.payments (vendor_id);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 200),
  date date not null,
  time text not null default '',
  location text not null default '',
  memo text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 200),
  period text not null default '기타',
  due_date date,
  assignee text not null default '함께' check (assignee in ('함께', '신랑', '신부')),
  done boolean not null default false,
  memo text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- 3) 권한: app_account에 등록된 계정만 읽고 쓸 수 있습니다.
do $$
declare t text;
begin
  foreach t in array array['settings', 'vendors', 'payments', 'events', 'tasks'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists couple_only on public.%I', t);
    execute format('create policy couple_only on public.%I for all to authenticated using (public.is_couple()) with check (public.is_couple())', t);
  end loop;
end $$;

-- 4) 실시간 동기화 (한 사람이 바꾸면 다른 폰에 바로 반영)
do $$
declare t text;
begin
  foreach t in array array['settings', 'vendors', 'payments', 'events', 'tasks'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- 5) 마지막으로, 아래 줄의 이메일을 Authentication에서 만든 공용 계정 이메일로 바꾼 뒤
--    주석(--)을 지우고 그 줄만 한 번 더 실행하세요.
-- insert into public.app_account (email) values ('여기에-공용계정-이메일') on conflict do nothing;
