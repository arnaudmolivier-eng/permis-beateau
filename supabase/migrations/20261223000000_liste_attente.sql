-- =====================================================================
-- Balisa : liste d'attente du site (« Être prévenu de l'ouverture »)
-- =====================================================================
-- À coller tel quel dans Supabase > SQL Editor, puis cliquer sur « Run ».
-- Le script peut être relancé sans risque : il ne supprime aucune donnée.
--
-- Contenu :
--   1. Table « liste_attente » : une ligne par adresse email
--   2. Sécurité : aucune lecture ni écriture directe depuis le site ou l'app
--   3. Fonction « rejoindre_liste_attente », seule porte d'entrée du formulaire
--
-- Les inscrits se consultent dans Supabase > Table Editor > liste_attente.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Table
-- ---------------------------------------------------------------------

create table if not exists public.liste_attente (
  id           uuid primary key default gen_random_uuid(),
  email        text not null unique
                 check (char_length(email) <= 254 and email = lower(email)
                        and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  pack         text check (pack in ('essentiel', 'duo', 'integral')),  -- vide = ne sait pas encore
  consentement text not null check (char_length(consentement) between 1 and 500), -- phrase acceptée par la personne
  cree_le      timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 2. Sécurité : RLS activée, aucune règle et aucun droit.
--    Ces adresses ne sont visibles que depuis le tableau de bord Supabase.
-- ---------------------------------------------------------------------

alter table public.liste_attente enable row level security;
revoke all on public.liste_attente from anon, authenticated;


-- ---------------------------------------------------------------------
-- 3. Inscription depuis le site
--    Une adresse déjà inscrite ne provoque pas d'erreur : le formulaire ne
--    permet donc pas de savoir qui figure dans la liste.
-- ---------------------------------------------------------------------

create or replace function public.rejoindre_liste_attente(p_email text, p_pack text, p_consentement text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.liste_attente (email, pack, consentement)
  values (lower(trim(p_email)), nullif(p_pack, ''), p_consentement)
  on conflict (email) do update
    set pack = coalesce(excluded.pack, public.liste_attente.pack);
$$;

revoke all on function public.rejoindre_liste_attente(text, text, text) from public;
grant execute on function public.rejoindre_liste_attente(text, text, text) to anon, authenticated;
