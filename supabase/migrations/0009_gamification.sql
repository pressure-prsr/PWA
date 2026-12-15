-- Fase 10: Gamification (XP, Streaks, Achievements) dengan proteksi anti-spoofing

create table if not exists public.user_xp (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  total_xp integer not null default 0 check (total_xp >= 0),
  current_level integer not null default 1 check (current_level >= 1),
  updated_at timestamptz not null default now()
);

create table if not exists public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount integer not null check (amount > 0),
  reason text not null,
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  icon text not null default 'award',
  requirement_type text not null check (requirement_type in ('xp_total', 'streak_days', 'lessons_completed', 'quizzes_passed')),
  requirement_value integer not null check (requirement_value > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  earned_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

create table if not exists public.user_streaks (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_activity_date date
);

alter table public.user_xp enable row level security;
alter table public.xp_transactions enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.user_streaks enable row level security;

-- Pengguna hanya dapat membaca data gamifikasi miliknya sendiri (tidak dapat memodifikasi XP secara langsung)
create policy "user_xp_select_own"
  on public.user_xp for select
  using (auth.uid() = user_id or public.is_staff(auth.uid()));

create policy "xp_transactions_select_own"
  on public.xp_transactions for select
  using (auth.uid() = user_id or public.is_staff(auth.uid()));

create policy "achievements_select_all"
  on public.achievements for select
  using (true);

create policy "achievements_manage_staff"
  on public.achievements for all
  using (public.is_staff(auth.uid()))
  with check (public.is_staff(auth.uid()));

create policy "user_achievements_select_own"
  on public.user_achievements for select
  using (auth.uid() = user_id or public.is_staff(auth.uid()));

create policy "user_streaks_select_own"
  on public.user_streaks for select
  using (auth.uid() = user_id or public.is_staff(auth.uid()));

-- RPC terproteksi di backend untuk memberikan XP secara idempotent dan memperbarui streak & achievement
create or replace function public.award_user_xp(
  p_amount integer,
  p_reason text,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_inserted_id uuid;
  v_total_xp integer;
  v_level integer;
  v_today date := (now() at time zone 'utc')::date;
  v_last_date date;
  v_current_streak integer := 0;
  v_longest_streak integer := 0;
begin
  if v_user_id is null then
    raise exception 'Unauthorized';
  end if;

  if p_amount <= 0 or p_amount > 500 then
    raise exception 'Invalid XP amount';
  end if;

  insert into public.xp_transactions (user_id, amount, reason, idempotency_key)
  values (v_user_id, p_amount, p_reason, p_idempotency_key)
  on conflict (idempotency_key) do nothing
  returning id into v_inserted_id;

  if v_inserted_id is not null then
    insert into public.user_xp (user_id, total_xp, current_level, updated_at)
    values (v_user_id, p_amount, greatest(1, floor(p_amount / 100.0)::integer + 1), now())
    on conflict (user_id) do update
      set total_xp = public.user_xp.total_xp + p_amount,
          current_level = greatest(1, floor((public.user_xp.total_xp + p_amount) / 100.0)::integer + 1),
          updated_at = now()
    returning total_xp, current_level into v_total_xp, v_level;
  else
    select total_xp, current_level into v_total_xp, v_level
    from public.user_xp
    where user_id = v_user_id;
  end if;

  -- Perbarui streak harian
  select last_activity_date, current_streak, longest_streak
  into v_last_date, v_current_streak, v_longest_streak
  from public.user_streaks
  where user_id = v_user_id;

  if not found then
    v_current_streak := 1;
    v_longest_streak := 1;
    insert into public.user_streaks (user_id, current_streak, longest_streak, last_activity_date)
    values (v_user_id, v_current_streak, v_longest_streak, v_today);
  elsif v_last_date is null or v_last_date < v_today then
    if v_last_date = v_today - 1 then
      v_current_streak := coalesce(v_current_streak, 0) + 1;
    else
      v_current_streak := 1;
    end if;
    v_longest_streak := greatest(coalesce(v_longest_streak, 0), v_current_streak);

    update public.user_streaks
    set current_streak = v_current_streak,
        longest_streak = v_longest_streak,
        last_activity_date = v_today
    where user_id = v_user_id;
  end if;

  -- Buka achievement berdasarkan total XP atau streak
  insert into public.user_achievements (user_id, achievement_id)
  select v_user_id, a.id
  from public.achievements a
  where (a.requirement_type = 'xp_total' and coalesce(v_total_xp, 0) >= a.requirement_value)
     or (a.requirement_type = 'streak_days' and coalesce(v_current_streak, 0) >= a.requirement_value)
  on conflict (user_id, achievement_id) do nothing;

  return jsonb_build_object(
    'awarded', v_inserted_id is not null,
    'total_xp', coalesce(v_total_xp, 0),
    'current_level', coalesce(v_level, 1),
    'current_streak', coalesce(v_current_streak, 0),
    'longest_streak', coalesce(v_longest_streak, 0)
  );
end;
$$;
