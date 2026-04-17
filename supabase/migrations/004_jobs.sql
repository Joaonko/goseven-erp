create table public.jobs (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.clients(id) on delete cascade not null,
  title text not null,
  type text not null default 'nova' check (type in ('nova', 'reposicao')),
  status text not null default 'aberta'
    check (status in ('aberta', 'em_andamento', 'pausada', 'concluida', 'cancelada')),
  is_strategic boolean not null default false,
  leadership_level text check (leadership_level in ('gerente', 'diretor', 'ceo', 'outro')),

  -- Briefing
  salary_range text,
  benefits text,
  expectations text,
  mission_vision_values text,
  job_description text,

  -- Controle
  responsible_name text,
  responsible_role text,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.jobs enable row level security;

create policy "Autenticados veem vagas"
  on jobs for select using (auth.uid() is not null);

create policy "Autenticados criam vagas"
  on jobs for insert with check (auth.uid() is not null);

create policy "Criador ou master atualiza vaga"
  on jobs for update using (
    auth.uid() = created_by or
    exists (select 1 from profiles where id = auth.uid() and role = 'master')
  );

create trigger jobs_updated_at
  before update on jobs
  for each row execute function update_updated_at();
