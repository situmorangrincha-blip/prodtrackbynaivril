export const SCHEMA = [
`create table if not exists tasks(
  id text primary key, title text not null, priority int default 2, due text,
  done boolean default false, done_at timestamptz, frog boolean default false, was_frog boolean default false,
  note text default '', created_at timestamptz default now())`,
`create table if not exists posts(
  id text primary key, title text not null, body text not null default '', kind text default 'opini',
  created_at timestamptz default now())`,
]
export const COLS = {
  tasks: ['title', 'priority', 'due', 'frog', 'note', 'done'],
  posts: ['title', 'body', 'kind'],
}
export const INT = new Set(['priority'])
export const BOOL = new Set(['frog', 'done'])
