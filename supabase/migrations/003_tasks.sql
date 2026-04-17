create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.clients(id) on delete cascade not null,
  title text not null,
  description text,
  assigned_to uuid references public.profiles(id),
  due_date date,
  status text not null default 'pendente'
    check (status in ('pendente', 'em_andamento', 'concluido', 'atrasado')),
  priority text not null default 'media'
    check (priority in ('baixa', 'media', 'alta')),
  created_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.tasks enable row level security;

-- Todos autenticados veem tasks
create policy "Autenticados veem tasks"
  on tasks for select using (auth.uid() is not null);

-- Todos autenticados criam tasks
create policy "Autenticados criam tasks"
  on tasks for insert with check (auth.uid() is not null);

-- Criador ou assigned pode atualizar
create policy "Criador ou assigned atualiza task"
  on tasks for update using (
    auth.uid() = created_by or auth.uid() = assigned_to
    or exists (select 1 from profiles where id = auth.uid() and role = 'master')
  );

-- Só master deleta
create policy "Master deleta tasks"
  on tasks for delete using (
    exists (select 1 from profiles where id = auth.uid() and role = 'master')
  );

create trigger tasks_updated_at
  before update on tasks
  for each row execute function update_updated_at();
