` block containing meticulously crafted SQL for everything mentioned. Lastly, I’ll add `<lov-actions>` with links to the SQL editor and storage bucket, along with a button to \"Implement the plan\" after SQL approval." duration="24.740664">
</lov-tool-use>

<lov-tool-use id="thinking-f693e060-ee94-4cf6-967d-103aa8b20657" name="lov-think" data="**Creating database tables and triggers**

I'm planning to insert default teams in the public.teams table, ensuring we handle conflicts appropriately. Next, I'll create the public.profiles table, which will link users to teams and store necessary metadata. I want to include a trigger to update timestamps correctly on profile changes.

Additionally, I’ll create a handle_new_user trigger to populate profiles upon user registration, automatically assigning a default 'student' role. I'll also set up tables for posts, comments, submissions, and announcements, ensuring row-level security is enabled for all." duration="16.086065">
</lov-tool-use>

<lov-tool-use id="thinking-02d4487c-6f47-4405-8992-4b74656d6369" name="lov-think" data="**Defining row-level security policies**

I'm setting up row-level security (RLS) policies for several tables. For profiles, I'll allow users to view their own and teammates' profiles, and enable them to update their own profiles. Teachers will be granted broader access.

For teams, I set the policy to allow authenticated users to read but restrict modifications to teachers. Posts, comments, submissions, and announcements will have similar policies based on team membership or roles, ensuring only authorized users can create, update, or delete entries. Finally, I need to ensure proper security for the user roles as well." duration="14.409929">
</lov-tool-use>

<lov-tool-use id="thinking-cb9bbc57-c741-42a4-8fe2-700d4c23114e" name="lov-think" data="**Establishing storage policies**

I’m defining policies for the 'Submissions' bucket. First, I'll allow authenticated users to upload files. Then, for reading, a user must either be a teacher or have a linked submission corresponding their team. For deletions, only the owner or a teacher can delete files if they're mapped.

I might need grants for roles, and I want to ensure that when a new user signs up, if no teacher exists, that user will be assigned the teacher role. I'll update the SQL function accordingly. Finally, I’ll finalize the plan and add resources for implementation." duration="3.085504">
</lov-tool-use>
Awesome — let’s lock in the backend and routing foundations so we can make everything work: real auth, proper redirects, customizable teams with team representatives, dark mode, and rebrand to “Class Connect”.

Here’s the plan and the exact SQL to set up your Supabase database and storage policies. Once you approve/run the SQL, I’ll wire up the frontend to use real sessions and route guards, replace the demo navigation, add the dark mode toggle, and implement the teacher/student flows with team management.

Architecture overview
<lov-mermaid>
erDiagram
  AUTH_USERS ||--o| PROFILES : "id -> id"
  PROFILES }o--|| TEAMS : "team_id"
  AUTH_USERS ||--o{ USER_ROLES : "id -> user_id"

  TEAMS ||--o{ POSTS : "id -> team_id"
  AUTH_USERS ||--o{ POSTS : "id -> author_id"

  POSTS ||--o{ COMMENTS : "id -> post_id"
  AUTH_USERS ||--o{ COMMENTS : "id -> author_id"

  TEAMS ||--o{ SUBMISSIONS : "id -> team_id"
  AUTH_USERS ||--o{ SUBMISSIONS : "id -> user_id"

  TEAMS ||--o{ ANNOUNCEMENTS : "id -> team_id (nullable)"
  AUTH_USERS ||--o{ ANNOUNCEMENTS : "id -> author_id"

  USER_ROLES {
    uuid id PK
    uuid user_id FK
    enum(app_role) role
    timestamptz created_at
  }

  PROFILES {
    uuid id PK
    text full_name
    uuid team_id FK
    bool is_team_representative
    timestamptz created_at
    timestamptz updated_at
  }

  TEAMS {
    uuid id PK
    text name UNIQUE
    text description
    uuid created_by
    timestamptz created_at
  }

  POSTS {
    uuid id PK
    uuid author_id
    uuid team_id
    text content
    timestamptz created_at
  }

  COMMENTS {
    uuid id PK
    uuid post_id
    uuid author_id
    text content
    timestamptz created_at
  }

  SUBMISSIONS {
    uuid id PK
    uuid user_id
    uuid team_id
    text file_name
    text file_path
    text file_type
    int file_size
    text status
    text teacher_feedback
    timestamptz created_at
    timestamptz reviewed_at
  }

  ANNOUNCEMENTS {
    uuid id PK
    text title
    text content
    uuid author_id
    uuid team_id NULL
    timestamptz created_at
  }
</lov-mermaid>

lov-plan
1) Supabase setup (now)
- Create enum app_role and user_roles table (+ has_role function).
- Create teams (customizable) and seed Team 1–Team 9.
- Create profiles (one-to-one with auth.users) with is_team_representative flag.
- Add trigger to auto-create profiles on signup and:
  - default “student” role for every new user
  - automatically promote the first account to “teacher” (bootstrap)
- Create posts, comments, submissions, and announcements tables.
- Enable Row Level Security everywhere with policies:
  - Students: only see their team’s data; can post/upload to their team.
  - Teacher: full access.
  - Team members can see each other’s profiles.
- Storage: Use existing Submissions bucket with policies that allow reading if there is a mapped row in public.submissions (owner, teammates, or teacher), and allow authenticated uploads.

2) Frontend integration and fixes
- Replace demo navigation with React Router routes: /login, /register, /dashboard, /teacher, /announcements, /profile.
- Implement Supabase auth (email/password) with redirects and onAuthStateChange for session.
- Route guards: Authenticated-only pages; teacher-only for /teacher.
- Registration: pick team from Supabase teams; optional “I’m the team representative” checkbox.
- File uploads to Submissions with 10 MB limit & allowed types; create submission metadata row.
- Team Dashboard: members, uploads, posts, comments; Announcements page (team/global).
- Teacher Panel: CRUD teams (create/rename/delete), see all submissions, mark reviewed and leave feedback, post announcements (global or team-specific).

3) UX updates
- Rebrand to “Class Connect” (title, headers).
- Dark mode using next-themes with a toggle in the header; persist choice.
- Add a top navigation bar and user menu (profile/logout).

4) Config
- Set Authentication > URL Configuration in Supabase (Site URL = your app URL; add it as a Redirect URL).
- After testing, consider disabling email confirmations for quicker local testing.

Once you approve the SQL below, I’ll implement the UI and routing changes and wire everything to the new backend.

</lov-plan>

Below are the SQL migrations to create tables, functions, triggers, RLS policies, and storage rules.

<lov-sql>
-- 0) Types and Roles
create type if not exists public.app_role as enum ('teacher', 'student');

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role),
  created_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

-- 1) Teams (customizable)
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.teams enable row level security;

-- Seed defaults (safe if already present)
insert into public.teams (name) values
  ('Team 1'),('Team 2'),('Team 3'),('Team 4'),
  ('Team 5'),('Team 6'),('Team 7'),('Team 8'),('Team 9')
on conflict (name) do nothing;

-- 2) Profiles (one row per user) with team and representative flag
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  team_id uuid references public.teams(id),
  is_team_representative boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Update timestamp trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_timestamp_on_profiles on public.profiles;
create trigger set_timestamp_on_profiles
before update on public.profiles
for each row
execute procedure public.handle_updated_at();

-- Auto-create profile & roles on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));

  -- Everyone gets student role by default
  insert into public.user_roles (user_id, role)
  values (new.id, 'student')
  on conflict (user_id, role) do nothing;

  -- Bootstrap: if no teacher exists yet, make this user a teacher
  if not exists (select 1 from public.user_roles where role = 'teacher') then
    insert into public.user_roles (user_id, role)
    values (new.id, 'teacher')
    on conflict (user_id, role) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3) Posts and Comments
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);
alter table public.posts enable row level security;

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);
alter table public.comments enable row level security;

-- 4) Submissions (file metadata for Storage)
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  file_name text not null,
  file_path text not null, -- path in Storage bucket 'Submissions'
  file_type text,
  file_size int,
  status text not null default 'submitted', -- 'submitted' | 'reviewed'
  teacher_feedback text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
alter table public.submissions enable row level security;

create index if not exists submissions_file_path_idx on public.submissions(file_path);

-- 5) Announcements (global or team-targeted)
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  author_id uuid not null references auth.users(id) on delete cascade,
  team_id uuid references public.teams(id), -- null = global
  created_at timestamptz not null default now()
);
alter table public.announcements enable row level security;

-- 6) RLS Policies

-- Teams
drop policy if exists "Teams: authenticated read" on public.teams;
create policy "Teams: authenticated read"
on public.teams for select to authenticated
using (true);

drop policy if exists "Teams: teacher modify" on public.teams;
create policy "Teams: teacher modify"
on public.teams for all to authenticated
using (public.has_role(auth.uid(),'teacher'))
with check (public.has_role(auth.uid(),'teacher'));

-- Profiles
drop policy if exists "Profiles: view self or teammates or teacher" on public.profiles;
create policy "Profiles: view self or teammates or teacher"
on public.profiles for select to authenticated
using (
  id = auth.uid()
  or public.has_role(auth.uid(),'teacher')
  or (team_id is not null and team_id = (select team_id from public.profiles where id = auth.uid()))
);

drop policy if exists "Profiles: user update own" on public.profiles;
create policy "Profiles: user update own"
on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "Profiles: teacher update any" on public.profiles;
create policy "Profiles: teacher update any"
on public.profiles for update to authenticated
using (public.has_role(auth.uid(),'teacher')) with check (true);

-- User roles
drop policy if exists "UserRoles: user read own or teacher read all" on public.user_roles;
create policy "UserRoles: user read own or teacher read all"
on public.user_roles for select to authenticated
using (user_id = auth.uid() or public.has_role(auth.uid(),'teacher'));

drop policy if exists "UserRoles: teacher manage" on public.user_roles;
create policy "UserRoles: teacher manage"
on public.user_roles for insert, update, delete to authenticated
using (public.has_role(auth.uid(),'teacher'))
with check (public.has_role(auth.uid(),'teacher'));

-- Posts
drop policy if exists "Posts: read team or teacher" on public.posts;
create policy "Posts: read team or teacher"
on public.posts for select to authenticated
using (
  team_id = (select team_id from public.profiles where id = auth.uid())
  or public.has_role(auth.uid(),'teacher')
);

drop policy if exists "Posts: create in own team" on public.posts;
create policy "Posts: create in own team"
on public.posts for insert to authenticated
with check (
  author_id = auth.uid()
  and team_id = (select team_id from public.profiles where id = auth.uid())
);

drop policy if exists "Posts: author or teacher modify" on public.posts;
create policy "Posts: author or teacher modify"
on public.posts for update, delete to authenticated
using (author_id = auth.uid() or public.has_role(auth.uid(),'teacher'));

-- Comments
drop policy if exists "Comments: read if post in team or teacher" on public.comments;
create policy "Comments: read if post in team or teacher"
on public.comments for select to authenticated
using (
  exists (
    select 1 from public.posts p
    where p.id = comments.post_id
      and (
        p.team_id = (select team_id from public.profiles where id = auth.uid())
        or public.has_role(auth.uid(),'teacher')
      )
  )
);

drop policy if exists "Comments: create if post in own team" on public.comments;
create policy "Comments: create if post in own team"
on public.comments for insert to authenticated
with check (
  author_id = auth.uid()
  and exists (
    select 1 from public.posts p
    where p.id = comments.post_id
      and p.team_id = (select team_id from public.profiles where id = auth.uid())
  )
);

drop policy if exists "Comments: author or teacher modify" on public.comments;
create policy "Comments: author or teacher modify"
on public.comments for update, delete to authenticated
using (author_id = auth.uid() or public.has_role(auth.uid(),'teacher'));

-- Submissions
drop policy if exists "Submissions: read team/owner/teacher" on public.submissions;
create policy "Submissions: read team/owner/teacher"
on public.submissions for select to authenticated
using (
  user_id = auth.uid()
  or team_id = (select team_id from public.profiles where id = auth.uid())
  or public.has_role(auth.uid(),'teacher')
);

drop policy if exists "Submissions: create in own team" on public.submissions;
create policy "Submissions: create in own team"
on public.submissions for insert to authenticated
with check (
  user_id = auth.uid()
  and team_id = (select team_id from public.profiles where id = auth.uid())
);

drop policy if exists "Submissions: owner or teacher modify" on public.submissions;
create policy "Submissions: owner or teacher modify"
on public.submissions for update, delete to authenticated
using (user_id = auth.uid() or public.has_role(auth.uid(),'teacher'))
with check (true);

-- Announcements
drop policy if exists "Announcements: read global/team or teacher" on public.announcements;
create policy "Announcements: read global/team or teacher"
on public.announcements for select to authenticated
using (
  team_id is null
  or team_id = (select team_id from public.profiles where id = auth.uid())
  or public.has_role(auth.uid(),'teacher')
);

drop policy if exists "Announcements: teacher modify" on public.announcements;
create policy "Announcements: teacher modify"
on public.announcements for insert, update, delete to authenticated
using (public.has_role(auth.uid(),'teacher'))
with check (public.has_role(auth.uid(),'teacher'));

-- 7) Storage policies for 'Submissions' bucket
-- Note: The bucket already exists and is private. These policies link access to public.submissions rows.

drop policy if exists "Storage: authenticated can upload to Submissions" on storage.objects;
create policy "Storage: authenticated can upload to Submissions"
on storage.objects for insert to authenticated
with check (bucket_id = 'Submissions');

drop policy if exists "Storage: read via submissions mapping or teacher" on storage.objects;
create policy "Storage: read via submissions mapping or teacher"
on storage.objects for select to authenticated
using (
  bucket_id = 'Submissions' and (
    public.has_role(auth.uid(),'teacher')
    or exists (
      select 1
      from public.submissions s
      where s.file_path = storage.objects.name
        and (
          s.user_id = auth.uid()
          or s.team_id = (select team_id from public.profiles where id = auth.uid())
        )
    )
  )
);

drop policy if exists "Storage: delete mapped by owner or teacher" on storage.objects;
create policy "Storage: delete mapped by owner or teacher"
on storage.objects for delete to authenticated
using (
  bucket_id = 'Submissions' and (
    public.has_role(auth.uid(),'teacher')
    or exists (
      select 1
      from public.submissions s
      where s.file_path = storage.objects.name
        and (
          s.user_id = auth.uid()
          or public.has_role(auth.uid(),'teacher')
        )
    )
  )
);
