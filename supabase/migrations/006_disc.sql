create table public.disc_assessments (
  id uuid default gen_random_uuid() primary key,
  token text unique not null default encode(gen_random_bytes(32), 'hex'),
  candidate_id uuid references public.candidates(id) on delete cascade not null,
  job_id uuid references public.jobs(id) on delete set null,
  job_candidate_id uuid references public.job_candidates(id) on delete set null,
  status text not null default 'pendente'
    check (status in ('pendente', 'concluido', 'expirado')),
  sent_at timestamptz default now(),
  completed_at timestamptz,
  expires_at timestamptz default (now() + interval '7 days'),
  score_d integer,
  score_i integer,
  score_s integer,
  score_c integer,
  dominant_profile text,
  answers jsonb,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

alter table public.disc_assessments enable row level security;

create policy "Autenticados gerenciam disc"
  on public.disc_assessments for all using (auth.uid() is not null);

create policy "Acesso público por token"
  on public.disc_assessments for select using (true);

create policy "Candidato submete por token"
  on public.disc_assessments for update using (true);
