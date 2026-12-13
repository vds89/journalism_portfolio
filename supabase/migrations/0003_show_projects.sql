-- Interruttore: mostra o nasconde la sezione «Altri progetti» (e la voce di menu) nel sito. Ripetibile.
alter table public.profile add column if not exists show_projects boolean not null default true;
