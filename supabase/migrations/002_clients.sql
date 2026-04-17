create table public.clients (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  segment text,
  size text check (size in ('micro', 'pequena', 'media', 'grande')),
  services text[] default '{}',
  status text not null default 'ativo' check (status in ('ativo', 'inativo')),
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.clients enable row level security;

-- Todos autenticados veem clientes
create policy "Autenticados veem clientes"
  on clients for select using (auth.uid() is not null);

-- Todos autenticados criam clientes
create policy "Autenticados criam clientes"
  on clients for insert with check (auth.uid() is not null);

-- Só master edita e desativa clientes
create policy "Master edita clientes"
  on clients for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'master')
  );

-- Trigger: atualiza updated_at automaticamente
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger clients_updated_at
  before update on clients
  for each row execute function update_updated_at();
