// Section -> To-do List (kotak) -> Item (centang di dalam kotak). Tulisan terpisah.
export const SCHEMA = [
`create table if not exists sections(
  id text primary key, name text not null, icon text default '📁', color text default '#F0476E',
  created_at timestamptz default now())`,
`create table if not exists lists(
  id text primary key, title text not null, section_id text references sections(id) on delete set null,
  priority int default 2, due text, note text default '', frog boolean default false,
  done boolean default false, done_at timestamptz, created_at timestamptz default now())`,
`create table if not exists items(
  id text primary key, list_id text not null references lists(id) on delete cascade,
  text text not null, done boolean default false, done_at timestamptz, created_at timestamptz default now())`,
`create table if not exists posts(
  id text primary key, title text not null, body text not null default '', kind text default 'opini',
  created_at timestamptz default now())`,
]
export const COLS = {
  sections: ['name', 'icon', 'color'],
  lists: ['title', 'section_id', 'priority', 'due', 'note', 'frog', 'done'],
  items: ['list_id', 'text', 'done'],
  posts: ['title', 'body', 'kind'],
}
export const INT = new Set(['priority'])
export const BOOL = new Set(['frog', 'done'])
export const NULLABLE = new Set(['due', 'section_id'])
export const HAS_DONE = new Set(['lists', 'items'])
export const ORDER = { sections: 'created_at', lists: 'created_at', items: 'created_at', posts: 'created_at desc' }
