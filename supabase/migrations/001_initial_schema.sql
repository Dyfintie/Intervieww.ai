-- Enable pgvector extension for similarity search
create extension if not exists vector;

-- 1. USERS Table
create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  display_name text not null,
  created_at timestamptz not null default now()
);

-- 2. CATEGORIES Table
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null
);

-- 3. QUESTION_SETS Table
create table question_sets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  difficulty text not null check (difficulty in ('junior', 'mid', 'senior'))
);

-- 4. QUESTIONS Table
create table questions (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete cascade not null,
  question_text text not null,
  difficulty text not null check (difficulty in ('junior', 'mid', 'senior')),
  embedding vector(1024), -- Assuming nv-embedqa-e5-v5 returns 1024-d vectors
  created_at timestamptz not null default now()
);

-- Create HNSW index for fast vector similarity search
create index on questions using hnsw (embedding vector_cosine_ops);
create index questions_category_id_idx on questions(category_id);

-- 5. SESSIONS Table
create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade not null,
  question_set_id uuid references question_sets(id) on delete set null,
  role text not null,
  difficulty text not null check (difficulty in ('junior', 'mid', 'senior')),
  status text not null check (status in ('created', 'in_progress', 'completed', 'abandoned')),
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create index sessions_user_id_idx on sessions(user_id);

-- 6. TURNS Table
create table turns (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade not null,
  turn_index integer not null,
  user_transcript text not null,
  ai_response text not null,
  reasoning_trace text,
  latency_ms float not null,
  created_at timestamptz not null default now()
);

create index turns_session_id_idx on turns(session_id);

-- 7. SCORES Table
create table scores (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade not null,
  user_id uuid references users(id) on delete cascade not null,
  overall_score float not null,
  breakdown jsonb not null,
  feedback_summary text not null,
  reasoning_trace text,
  created_at timestamptz not null default now()
);

create index scores_session_id_idx on scores(session_id);
create index scores_user_id_idx on scores(user_id);

-- Create RPC function for pgvector similarity search
create or replace function match_questions (
  query_embedding vector(1024),
  match_threshold float,
  match_count int,
  filter_difficulty text default null
)
returns setof questions
language sql
stable
as $$
  select *
  from questions
  where 1 - (questions.embedding <=> query_embedding) > match_threshold
    and (filter_difficulty is null or questions.difficulty = filter_difficulty)
  order by questions.embedding <=> query_embedding
  limit match_count;
$$;
