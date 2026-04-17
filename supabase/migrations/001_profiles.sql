create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text not null,
  role text not null default 'colaborador' check (role in ('master', 'colaborador')),
  avatar_url text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

-- Usuário vê o próprio perfil
create policy "Usuário vê próprio perfil"
  on profiles for select using (auth.uid() = id);

-- Master vê todos os perfis
create policy "Master vê todos os perfis"
  on profiles for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'master')
  );

-- Usuário atualiza próprio perfil
create policy "Usuário atualiza próprio perfil"
  on profiles for update using (auth.uid() = id);

-- Trigger: cria perfil automaticamente ao criar usuário no auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
