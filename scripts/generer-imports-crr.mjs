// Génère les deux scripts SQL d'import du CRR à partir du pack contenu/crr :
//   supabase/crr/import-fiches-crr.sql     (20 fiches, mises à jour si on relance)
//   supabase/crr/import-questions-crr.sql  (questions en brouillon, doublons ignorés)
//
// À relancer après une modification du pack :  node scripts/generer-imports-crr.mjs
// Aucune connexion à Supabase : le script écrit seulement des fichiers .sql.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const racine = join(dirname(fileURLToPath(import.meta.url)), '..')
const pack = join(racine, 'contenu', 'crr')
const sortie = join(racine, 'supabase', 'crr')

const lireJson = (chemin) => JSON.parse(readFileSync(chemin, 'utf8'))
const sql = (texte) => (texte === null || texte === undefined || texte === '' ? 'null' : `'${String(texte).replace(/'/g, "''")}'`)

// Thèmes connus : ceux de l'arborescence + le Bonus
const arborescence = lireJson(join(pack, 'arborescence_cours_crr.json'))
const slugsExamen = arborescence.modules.flatMap((m) => m.fiches.map((f) => f.slug))
const slugsConnus = new Set([...slugsExamen, 'crr-fluvial-bonus'])

// ---------- Fiches ----------

const { fiches } = lireJson(join(pack, 'fiches', 'fiches_crr.json'))
const lignesFiches = fiches.map((f) => {
  if (!slugsConnus.has(f.theme_slug)) throw new Error(`Fiche : thème inconnu ${f.theme_slug}`)
  // La ligne « Source » est dans le fichier .md de la fiche, pas dans le JSON
  const md = readFileSync(join(pack, 'fiches', f.fichier.replace(/^fiches\//, '')), 'utf8')
  const source = md
    .split('\n')
    .map((l) => l.trim())
    .find((l) => /^\*Source\s*:/.test(l))
  const contenu = f.contenu.trimEnd() + (source ? `\n\n---\n${source}\n` : '\n')
  return `  (${sql(f.theme_slug)}, ${sql(f.titre)}, ${sql(contenu)}, ${Number(f.ordre) || 1})`
})

const sqlFiches = `-- Balisa : import des ${fiches.length} fiches de cours du CRR, au statut brouillon.
-- Fichier généré par scripts/generer-imports-crr.mjs à partir de contenu/crr/fiches/fiches_crr.json.
-- À coller dans Supabase > SQL Editor, puis « Run », APRÈS le script migrations/20261214000000_crr.sql.
-- Peut être relancé : chaque fiche est mise à jour (titre, contenu, ordre) sans créer de doublon.
-- Le statut n'est jamais modifié par un nouvel import : une fiche publiée reste publiée.
insert into public.fiches (theme_id, titre, contenu, ordre, statut, cle_import)
select t.id, v.titre, v.contenu, v.ordre, 'brouillon', 'crr/' || v.theme_slug
from (values
${lignesFiches.join(',\n')}
) as v(theme_slug, titre, contenu, ordre)
join public.themes t on t.permis_id = 'crr' and t.slug = v.theme_slug
on conflict (cle_import) do update
  set theme_id = excluded.theme_id,
      titre    = excluded.titre,
      contenu  = excluded.contenu,
      ordre    = excluded.ordre;

-- Contrôle : attendu ${fiches.length} fiches CRR
select count(*) as fiches_crr from public.fiches where cle_import like 'crr/%';
`

// ---------- Questions ----------

// Lecture d'un CSV (guillemets doubles, virgules, retours à la ligne dans les champs)
function lireCsv(texte) {
  const rangees = []
  let rangee = []
  let champ = ''
  let guillemets = false
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i]
    if (guillemets) {
      if (c === '"' && texte[i + 1] === '"') {
        champ += '"'
        i++
      } else if (c === '"') guillemets = false
      else champ += c
    } else if (c === '"') guillemets = true
    else if (c === ',') {
      rangee.push(champ)
      champ = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && texte[i + 1] === '\n') i++
      rangee.push(champ)
      if (rangee.some((x) => x !== '')) rangees.push(rangee)
      rangee = []
      champ = ''
    } else champ += c
  }
  rangee.push(champ)
  if (rangee.some((x) => x !== '')) rangees.push(rangee)
  return rangees
}

const [entetes, ...donnees] = lireCsv(readFileSync(join(pack, 'questions_crr.csv'), 'utf8').replace(/^﻿/, ''))
const col = Object.fromEntries(entetes.map((e, i) => [e.trim(), i]))
const erreurs = []
const lignesQuestions = donnees.map((r, n) => {
  const v = (nom) => (r[col[nom]] ?? '').trim()
  const bonne = v('bonne_reponse').toUpperCase()
  const ligne = n + 2
  if (v('permis') !== 'crr') erreurs.push(`ligne ${ligne} : permis « ${v('permis')} »`)
  if (!slugsConnus.has(v('theme'))) erreurs.push(`ligne ${ligne} : thème inconnu « ${v('theme')} »`)
  if (!['A', 'B', 'C', 'D'].includes(bonne)) erreurs.push(`ligne ${ligne} : bonne réponse « ${bonne} »`)
  if (!v('enonce') || !v('reponse_a') || !v('reponse_b')) erreurs.push(`ligne ${ligne} : champ obligatoire vide`)
  if (bonne && !v(`reponse_${bonne.toLowerCase()}`)) erreurs.push(`ligne ${ligne} : la bonne réponse ${bonne} est vide`)
  return `  (${[
    v('theme'),
    v('enonce'),
    v('image'),
    v('reponse_a'),
    v('reponse_b'),
    v('reponse_c'),
    v('reponse_d'),
    bonne,
    v('explication'),
    v('source'),
  ]
    .map(sql)
    .join(', ')})`
})
if (erreurs.length) {
  console.error(`Le CSV contient ${erreurs.length} erreur(s) :\n- ${erreurs.join('\n- ')}`)
  process.exit(1)
}

const sqlQuestions = `-- Balisa : import des ${donnees.length} questions du CRR, au statut brouillon.
-- Fichier généré par scripts/generer-imports-crr.mjs à partir de contenu/crr/questions_crr.csv.
-- À coller dans Supabase > SQL Editor, puis « Run », APRÈS le script migrations/20261214000000_crr.sql.
-- Peut être relancé sans créer de doublon (même thème + même énoncé + même image = ignorée).
-- Toutes les questions restent en brouillon : elles se publient dans l'admin après relecture.
insert into public.questions
  (theme_id, enonce, image_url, reponse_a, reponse_b, reponse_c, reponse_d, bonne_reponse, explication, source, statut)
select t.id, v.enonce, v.image_url, v.reponse_a, v.reponse_b, v.reponse_c, v.reponse_d, v.bonne_reponse, v.explication, v.source, 'brouillon'
from (values
${lignesQuestions.join(',\n')}
) as v(theme_slug, enonce, image_url, reponse_a, reponse_b, reponse_c, reponse_d, bonne_reponse, explication, source)
join public.themes t on t.permis_id = 'crr' and t.slug = v.theme_slug
where not exists (
  select 1 from public.questions q
  where q.theme_id = t.id
    and lower(regexp_replace(trim(q.enonce), '\\s+', ' ', 'g')) = lower(regexp_replace(trim(v.enonce), '\\s+', ' ', 'g'))
    and lower(coalesce(q.image_url, '')) = lower(coalesce(v.image_url, ''))
);

-- Contrôle : nombre de questions du CRR par statut (attendu au premier import : ${donnees.length} brouillons)
select q.statut, count(*) from public.questions q
join public.themes t on t.id = q.theme_id and t.permis_id = 'crr'
group by q.statut;
`

mkdirSync(sortie, { recursive: true })
writeFileSync(join(sortie, 'import-fiches-crr.sql'), sqlFiches)
writeFileSync(join(sortie, 'import-questions-crr.sql'), sqlQuestions)
console.log(`OK : ${fiches.length} fiches et ${donnees.length} questions → supabase/crr/`)
