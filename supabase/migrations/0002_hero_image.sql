-- Immagine di sfondo della presentazione in Home (facoltativa). Ripetibile.
alter table public.profile add column if not exists hero_image_path text;
