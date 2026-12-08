import { cheminImageValide } from '../moteur/chemin-image'
import type { Lettre, NouvelleQuestion, QuestionAdmin, Statut, ThemeAdmin } from './donnees'

// Import des questions depuis un fichier CSV (format décrit dans CLAUDE.md) :
// permis,theme,enonce,image,reponse_a,reponse_b,reponse_c,reponse_d,bonne_reponse,explication,source,statut
// Le séparateur peut être la virgule ou le point-virgule (Excel en français).

export const COLONNES_CSV = [
  'permis',
  'theme',
  'enonce',
  'image',
  'reponse_a',
  'reponse_b',
  'reponse_c',
  'reponse_d',
  'bonne_reponse',
  'explication',
  'source',
  'statut',
] as const

export const MODELE_CSV =
  COLONNES_CSV.join(',') +
  '\n' +
  'fluvial,signaux-sonores,"Un bateau émet trois sons brefs. Que signifie ce signal ?",,Je viens sur tribord,Je viens sur bâbord,Je bats en arrière,Je suis incapable de manœuvrer,C,"Trois sons brefs : le bateau recule.","Règlement général de police, signaux sonores",brouillon\n'

// Découpe le texte CSV en lignes et cellules (gère les guillemets et les retours à la ligne entre guillemets)
export function lireCsv(texte: string): { separateur: string; lignes: string[][] } {
  const propre = texte.replace(/^\uFEFF/, '')
  const premiereLigne = propre.split(/\r?\n/, 1)[0] ?? ''
  const separateur = (premiereLigne.match(/;/g)?.length ?? 0) > (premiereLigne.match(/,/g)?.length ?? 0) ? ';' : ','
  const lignes: string[][] = []
  let ligne: string[] = []
  let cellule = ''
  let entreGuillemets = false
  for (let i = 0; i < propre.length; i++) {
    const c = propre[i]
    if (entreGuillemets) {
      if (c === '"') {
        if (propre[i + 1] === '"') {
          cellule += '"'
          i++
        } else entreGuillemets = false
      } else cellule += c
    } else if (c === '"') entreGuillemets = true
    else if (c === separateur) {
      ligne.push(cellule)
      cellule = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && propre[i + 1] === '\n') i++
      ligne.push(cellule)
      lignes.push(ligne)
      ligne = []
      cellule = ''
    } else cellule += c
  }
  if (cellule || ligne.length) {
    ligne.push(cellule)
    lignes.push(ligne)
  }
  return { separateur, lignes: lignes.filter((l) => l.some((c) => c.trim())) }
}

export type LigneAnalysee = {
  numero: number // numéro de ligne dans le fichier (en-tête = 1)
  question?: NouvelleQuestion
  erreurs: string[]
  doublon: boolean
  apercu: string
}

export type Analyse = {
  colonnesManquantes: string[]
  lignes: LigneAnalysee[]
  imagesManquantes: string[] // chemins d'images citées dans le fichier mais absentes du stockage
}

const normaliser = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase()

// Vérifie chaque ligne avant import, sans rien envoyer à la base.
// imagesDeposees : chemins des images présentes dans le stockage (null = non vérifié)
export function analyserCsv(
  texte: string,
  themes: ThemeAdmin[],
  existantes: QuestionAdmin[],
  imagesDeposees: Set<string> | null = null,
): Analyse {
  const { lignes } = lireCsv(texte)
  const [entete = [], ...donnees] = lignes
  const index = new Map(entete.map((c, i) => [c.trim().toLowerCase(), i]))
  const colonnesManquantes = COLONNES_CSV.filter((c) => c !== 'image' && !index.has(c))
  if (colonnesManquantes.length) return { colonnesManquantes, lignes: [], imagesManquantes: [] }

  // Une question est un doublon si même thème + même énoncé + même image
  // (« Que signifie ce panneau ? » revient avec des panneaux différents)
  const cle = (themeId: string, enonce: string, image: string | null) =>
    `${themeId}|${normaliser(enonce)}|${(image ?? '').trim().toLowerCase()}`
  const dejaLa = new Set(existantes.map((q) => cle(q.theme_id, q.enonce, q.image_url)))
  const imagesManquantes = new Set<string>()
  const val = (l: string[], c: string) => (index.has(c) ? (l[index.get(c)!] ?? '').trim() : '')

  const analysees = donnees.map((l, n): LigneAnalysee => {
    const erreurs: string[] = []
    const permis = val(l, 'permis').toLowerCase()
    const slug = val(l, 'theme').toLowerCase()
    const theme = themes.find((t) => t.permis_id === permis && t.slug === slug)
    if (!theme) erreurs.push(`Thème « ${permis}/${slug} » inconnu`)

    const enonce = val(l, 'enonce')
    if (!enonce) erreurs.push('Énoncé vide')
    const reponses = ['a', 'b', 'c', 'd'].map((x) => val(l, `reponse_${x}`))
    if (!reponses[0] || !reponses[1]) erreurs.push('Les réponses A et B sont obligatoires')
    if (!reponses[2] && reponses[3]) erreurs.push('Réponse D remplie mais pas la C')

    const bonne = val(l, 'bonne_reponse').toUpperCase() as Lettre
    const positionBonne = ['A', 'B', 'C', 'D'].indexOf(bonne)
    if (positionBonne < 0) erreurs.push('Bonne réponse : mettre A, B, C ou D')
    else if (!reponses[positionBonne]) erreurs.push(`La réponse ${bonne} (bonne réponse) est vide`)

    const statutBrut = val(l, 'statut').toLowerCase().replace('é', 'e') || 'brouillon'
    const statut = statutBrut as Statut
    if (!['brouillon', 'relu', 'publie'].includes(statut)) erreurs.push('Statut : brouillon, relu ou publie')
    const source = val(l, 'source')
    if (statut === 'publie' && !source) erreurs.push('Une question publiée doit avoir une source')

    const image = val(l, 'image')
    if (image && !cheminImageValide(image))
      erreurs.push("Image : adresse https://… ou chemin d'image (ex. signalisation/A1.png)")
    else if (image && imagesDeposees && !/^https:\/\//i.test(image) && !imagesDeposees.has(image))
      imagesManquantes.add(image)

    const doublon = Boolean(theme && enonce && dejaLa.has(cle(theme.id, enonce, image)))
    if (theme && enonce) dejaLa.add(cle(theme.id, enonce, image))

    return {
      numero: n + 2,
      erreurs,
      doublon: doublon && !erreurs.length,
      apercu: enonce || '(énoncé vide)',
      question:
        erreurs.length || !theme
          ? undefined
          : {
              theme_id: theme.id,
              enonce,
              image_url: image || null,
              reponse_a: reponses[0],
              reponse_b: reponses[1],
              reponse_c: reponses[2] || null,
              reponse_d: reponses[3] || null,
              bonne_reponse: bonne,
              explication: val(l, 'explication') || null,
              source: source || null,
              statut,
            },
    }
  })
  return { colonnesManquantes: [], lignes: analysees, imagesManquantes: [...imagesManquantes].sort() }
}
