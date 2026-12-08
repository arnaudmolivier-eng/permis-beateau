-- =====================================================================
-- Balisa : stockage des images des questions (panneaux, signaux…)
-- =====================================================================
-- À coller tel quel dans Supabase > SQL Editor, puis cliquer sur « Run ».
-- Le script peut être relancé sans risque : il ne supprime aucune donnée.
--
-- Il crée un « bucket » (un dossier de fichiers) nommé « questions » :
--   - PUBLIC en lecture : n'importe qui peut afficher une image à partir
--     de son adresse (indispensable pour l'app, même sans être connecté) ;
--   - seul le compte admin peut y déposer, remplacer ou supprimer des images
--     (depuis la page d'administration > Import CSV).
-- Limites : 2 Mo par image, formats PNG, JPEG, WebP et SVG.
--
-- Dans la table « questions », la colonne image_url contient soit une adresse
-- complète (https://…), soit un chemin dans ce bucket (ex. signalisation/A1.png).
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('questions', 'questions', true, 2097152,
        array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Lister le contenu du bucket : réservé à l'admin
-- (l'affichage d'une image par son adresse publique ne passe pas par cette règle)
drop policy if exists "images questions : liste admin" on storage.objects;
create policy "images questions : liste admin" on storage.objects
  for select to authenticated
  using (bucket_id = 'questions' and public.est_admin());

drop policy if exists "images questions : ajout admin" on storage.objects;
create policy "images questions : ajout admin" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'questions' and public.est_admin());

drop policy if exists "images questions : modification admin" on storage.objects;
create policy "images questions : modification admin" on storage.objects
  for update to authenticated
  using (bucket_id = 'questions' and public.est_admin())
  with check (bucket_id = 'questions' and public.est_admin());

drop policy if exists "images questions : suppression admin" on storage.objects;
create policy "images questions : suppression admin" on storage.objects
  for delete to authenticated
  using (bucket_id = 'questions' and public.est_admin());
