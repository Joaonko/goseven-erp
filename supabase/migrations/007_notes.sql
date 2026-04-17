-- candidate_notes: feed de notas por etapa do pipeline
create table public.candidate_notes (
  id             uuid        default gen_random_uuid() primary key,
  job_candidate_id uuid      references public.job_candidates(id) on delete cascade not null,
  stage          text        not null check (stage in ('entrevista', 'teste', 'parecer')),
  content        text        not null,
  author_id      uuid        references public.profiles(id) on delete set null,
  created_at     timestamptz default now()
);

create index on public.candidate_notes (job_candidate_id, stage, created_at);

alter table public.candidate_notes enable row level security;

create policy "Autenticados gerenciam notas"
  on public.candidate_notes for all
  to authenticated
  using (true)
  with check (true);
