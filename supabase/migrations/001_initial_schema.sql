-- ConsentIQ Initial Supabase Schema, RLS Policies, and Immutable Audit Controls
-- Matches frontend domain contracts in src/lib/consent-types.ts and src/lib/auth-context.tsx.

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'name', '')), '')
  )
  on conflict (id) do update
    set email = excluded.email,
        name = coalesce(excluded.name, public.profiles.name),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Policy Analyses (maps to PolicyAnalysisResult)
create table if not exists public.policy_analyses (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  document_name text,
  analyzed_at timestamptz not null default now(),
  word_count integer not null default 0 check (word_count >= 0),
  summary text not null,
  clauses jsonb not null default '[]'::jsonb,
  risks jsonb not null default '[]'::jsonb,
  missing_information jsonb not null default '[]'::jsonb,
  disclaimer text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_policy_analyses_user_analyzed
  on public.policy_analyses (user_id, analyzed_at desc);

alter table public.policy_analyses enable row level security;

create policy "Users can view their own policy analyses"
  on public.policy_analyses for select
  using (auth.uid() = user_id);

create policy "Users can insert their own policy analyses"
  on public.policy_analyses for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own policy analyses"
  on public.policy_analyses for delete
  using (auth.uid() = user_id);

-- 3. Withdrawal Requests (maps to WithdrawalRequest)
create table if not exists public.withdrawal_requests (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reference_id text not null check (char_length(trim(reference_id)) > 0),
  request_type text not null check (request_type in ('Consent Withdrawal', 'Data Deletion')),
  description text,
  status text not null default 'Submitted'
    check (status in ('Submitted', 'Under Review', 'Processing', 'Completed')),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_withdrawal_requests_user_submitted
  on public.withdrawal_requests (user_id, submitted_at desc);

alter table public.withdrawal_requests enable row level security;

create policy "Users can view their own withdrawal requests"
  on public.withdrawal_requests for select
  using (auth.uid() = user_id);

create policy "Users can create their own withdrawal requests"
  on public.withdrawal_requests for insert
  with check (auth.uid() = user_id and status = 'Submitted');

-- Direct client updates to status are blocked by trigger below;
-- status transitions must go through public.update_withdrawal_status().
create policy "Users can update description of their own withdrawal requests"
  on public.withdrawal_requests for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Withdrawal Audit Events (maps to AuditEvent, strictly append-only via server triggers/RPC)
create table if not exists public.withdrawal_audit_events (
  id text primary key,
  withdrawal_id text not null references public.withdrawal_requests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  previous_status text
    check (previous_status is null or previous_status in ('Submitted', 'Under Review', 'Processing', 'Completed')),
  new_status text not null
    check (new_status in ('Submitted', 'Under Review', 'Processing', 'Completed')),
  timestamp timestamptz not null default now(),
  note text
);

create index if not exists idx_withdrawal_audit_events_withdrawal_ts
  on public.withdrawal_audit_events (withdrawal_id, timestamp asc);

alter table public.withdrawal_audit_events enable row level security;

-- Read-only for clients: no INSERT, UPDATE, or DELETE policies exist for authenticated/anon roles.
create policy "Users can view audit events for their own withdrawal requests"
  on public.withdrawal_audit_events for select
  using (auth.uid() = user_id);

-- Automatically record the initial Submitted audit event on request creation
create or replace function public.handle_withdrawal_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.withdrawal_audit_events (
    id,
    withdrawal_id,
    user_id,
    previous_status,
    new_status,
    timestamp,
    note
  )
  values (
    'EVT-' || to_char(now(), 'YYYYMMDDHH24MISSMS') || '-' || substr(md5(random()::text), 1, 6),
    new.id,
    new.user_id,
    null,
    'Submitted',
    new.submitted_at,
    'Withdrawal request submitted.'
  );
  return new;
end;
$$;

drop trigger if exists on_withdrawal_request_created on public.withdrawal_requests;
create trigger on_withdrawal_request_created
  after insert on public.withdrawal_requests
  for each row execute function public.handle_withdrawal_insert();

-- Guard direct status mutations on withdrawal_requests unless called via update_withdrawal_status()
create or replace function public.guard_withdrawal_status_update()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status
     and current_setting('app.allow_status_update', true) is distinct from 'true' then
    raise exception 'Direct status updates are not allowed; use update_withdrawal_status().';
  end if;
  return new;
end;
$$;

drop trigger if exists before_withdrawal_status_update on public.withdrawal_requests;
create trigger before_withdrawal_status_update
  before update on public.withdrawal_requests
  for each row execute function public.guard_withdrawal_status_update();

-- Secure RPC for validated status transitions + append-only audit event creation
create or replace function public.update_withdrawal_status(
  p_id text,
  p_status text,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_req public.withdrawal_requests%rowtype;
  v_now timestamptz := now();
  v_trimmed_note text := nullif(trim(coalesce(p_note, '')), '');
  v_valid boolean := false;
  v_events jsonb;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  if p_status not in ('Submitted', 'Under Review', 'Processing', 'Completed') then
    raise exception 'Invalid withdrawal status: %', p_status;
  end if;

  select *
    into v_req
    from public.withdrawal_requests
   where id = p_id
     and user_id = v_uid
   for update;

  if not found then
    raise exception 'Withdrawal request not found.';
  end if;

  if v_req.status = 'Completed' then
    raise exception 'Completed withdrawal requests cannot be modified.';
  end if;

  -- Enforce forward-only status lifecycle (or same-status note append while non-Completed)
  v_valid := case
    when v_req.status = p_status then v_trimmed_note is not null
    when v_req.status = 'Submitted' and p_status in ('Under Review', 'Processing', 'Completed') then true
    when v_req.status = 'Under Review' and p_status in ('Processing', 'Completed') then true
    when v_req.status = 'Processing' and p_status = 'Completed' then true
    else false
  end;

  if not v_valid then
    raise exception 'Invalid status transition from % to %.', v_req.status, p_status;
  end if;

  perform set_config('app.allow_status_update', 'true', true);

  update public.withdrawal_requests
     set status = p_status,
         updated_at = v_now
   where id = p_id
     and user_id = v_uid;

  insert into public.withdrawal_audit_events (
    id,
    withdrawal_id,
    user_id,
    previous_status,
    new_status,
    timestamp,
    note
  )
  values (
    'EVT-' || to_char(v_now, 'YYYYMMDDHH24MISSMS') || '-' || substr(md5(random()::text), 1, 6),
    p_id,
    v_uid,
    v_req.status,
    p_status,
    v_now,
    v_trimmed_note
  );

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', e.id,
        'previousStatus', e.previous_status,
        'newStatus', e.new_status,
        'timestamp', e.timestamp,
        'note', e.note
      )
      order by e.timestamp asc
    ),
    '[]'::jsonb
  )
    into v_events
    from public.withdrawal_audit_events e
   where e.withdrawal_id = p_id
     and e.user_id = v_uid;

  return jsonb_build_object(
    'id', v_req.id,
    'referenceId', v_req.reference_id,
    'requestType', v_req.request_type,
    'description', v_req.description,
    'status', p_status,
    'submittedAt', v_req.submitted_at,
    'updatedAt', v_now,
    'auditHistory', v_events
  );
end;
$$;

grant execute on function public.update_withdrawal_status(text, text, text) to authenticated;
