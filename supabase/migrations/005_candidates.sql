-- Tabela principal de candidatos (banco de talentos)
create table public.candidates (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  email text,
  phone text,
  linkedin_url text,
  role_current text,
  company_current text,
  salary_expectation text,
  location text,
  resume_url text,
  notes text,
  tags text[] default '{}',
  created_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.candidates enable row level security;

create policy "Autenticados veem candidatos"
  on candidates for select using (auth.uid() is not null);

create policy "Autenticados criam candidatos"
  on candidates for insert with check (auth.uid() is not null);

create policy "Autenticados atualizam candidatos"
  on candidates for update using (auth.uid() is not null);

-- Vinculação candidato <-> vaga (pipeline)
create table public.job_candidates (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references public.jobs(id) on delete cascade not null,
  candidate_id uuid references public.candidates(id) on delete cascade not null,
  stage text not null default 'curriculo'
    check (stage in (
      'curriculo',
      'entrevista',
      'teste',
      'parecer',
      'finalista',
      'contratado',
      'reprovado'
    )),
  is_approved boolean,
  rejection_reason text,
  interview_notes text,
  test_result text,
  final_opinion text,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(job_id, candidate_id)
);

alter table public.job_candidates enable row level security;

create policy "Autenticados veem job_candidates"
  on job_candidates for select using (auth.uid() is not null);

create policy "Autenticados criam job_candidates"
  on job_candidates for insert with check (auth.uid() is not null);

create policy "Autenticados atualizam job_candidates"
  on job_candidates for update using (auth.uid() is not null);

create trigger candidates_updated_at
  before update on candidates
  for each row execute function update_updated_at();

create trigger job_candidates_updated_at
  before update on job_candidates
  for each row execute function update_updated_at();
