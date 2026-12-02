-- Foto de cada zona para el selector del visitante («Elige tu zona»), aparte de su ilustración (el
-- mapa, 2:1). La cambia un admin desde el gestor (Ubicación → Fotos de las zonas). Las políticas de
-- zonas ya cubren la columna nueva: todos la leen y solo el admin la cambia («admin gestiona zonas»).
-- El medio es tipo 'foto', así que la base exige su texto alternativo en español.

alter table public.zonas
  add column foto_id uuid;

alter table public.zonas
  add constraint zonas_foto_id_fkey
    foreign key (foto_id) references public.medios (id) on delete set null;
