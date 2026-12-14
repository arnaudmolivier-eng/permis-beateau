import type { ReactNode } from 'react'
import { IconeAmpoule, IconeAttention, IconeRetenir } from './Icones'

// Affiche le texte d'une fiche de cours écrit avec une mise en forme simple
// (un « Markdown » réduit, sans bibliothèque) :
//   ## Titre           ### Sous-titre
//   - élément de liste 1. liste numérotée   (sous-liste : 2 espaces devant)
//   **gras**           *italique*
//   | Signal | Sens |  tableau (une ligne par rangée, la 1re = en-têtes)
//   ---                ligne de séparation
// Une ligne vide sépare deux paragraphes.
// Encadrés : un titre de niveau 2 nommé « À retenir », « Le piège » ou
// « Astuce mémo » ouvre un encadré qui va jusqu'au titre suivant (ou jusqu'à ---).
// Le texte est transformé en éléments React : aucun HTML n'est injecté.

type Liste = { numerotee: boolean; elements: { texte: string; sousListe?: Liste }[] }

type TypeEncadre = 'retenir' | 'piege' | 'astuce'

type Bloc =
  | { type: 'titre'; niveau: 2 | 3; texte: string }
  | { type: 'liste'; liste: Liste }
  | { type: 'tableau'; entetes: string[]; lignes: string[][] }
  | { type: 'paragraphe'; texte: string }
  | { type: 'separateur' }
  | { type: 'encadre'; genre: TypeEncadre; titre: string; blocs: Bloc[] }

const ENCADRES: Record<string, TypeEncadre> = {
  'à retenir': 'retenir',
  'le piège': 'piege',
  'astuce mémo': 'astuce',
}

const estLigneTableau = (l: string) => l.startsWith('|')
const estSeparateurTableau = (l: string) => /^\|?[\s:|-]+\|?$/.test(l) && l.includes('-')
const estSeparateur = (l: string) => /^(-{3,}|\*{3,}|_{3,})$/.test(l)
const PUCE = /^[-*•]\s+/
const NUMERO = /^\d+[.)]\s+/
const estElementListe = (l: string) => PUCE.test(l) || NUMERO.test(l)
const retrait = (l: string) => l.length - l.replace(/^[ \t]+/, '').length
const cellules = (l: string) =>
  l
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())

export function decouper(texte: string): Bloc[] {
  const lignes = texte.replace(/\r\n?/g, '\n').split('\n')
  const blocs: Bloc[] = []
  let i = 0
  while (i < lignes.length) {
    const ligne = lignes[i].trim()
    if (!ligne) {
      i++
      continue
    }
    if (estSeparateur(ligne)) {
      blocs.push({ type: 'separateur' })
      i++
      continue
    }
    const titre = /^(#{1,3})\s+(.*)$/.exec(ligne)
    if (titre) {
      blocs.push({ type: 'titre', niveau: titre[1].length >= 3 ? 3 : 2, texte: titre[2] })
      i++
      continue
    }
    if (estLigneTableau(ligne)) {
      const rangees: string[][] = []
      while (i < lignes.length && estLigneTableau(lignes[i].trim())) {
        const l = lignes[i].trim()
        if (!estSeparateurTableau(l)) rangees.push(cellules(l))
        i++
      }
      const [entetes = [], ...reste] = rangees
      blocs.push({ type: 'tableau', entetes, lignes: reste })
      continue
    }
    if (estElementListe(ligne)) {
      // Liste principale (au retrait de la 1re ligne) ; les lignes plus en retrait
      // forment une sous-liste rattachée à l'élément précédent.
      const base = retrait(lignes[i])
      const numerotee = NUMERO.test(ligne)
      const liste: Liste = { numerotee, elements: [] }
      while (i < lignes.length) {
        const brute = lignes[i]
        const l = brute.trim()
        if (!l || !estElementListe(l)) break
        const dernier = liste.elements[liste.elements.length - 1]
        if (retrait(brute) > base && dernier) {
          dernier.sousListe ??= { numerotee: NUMERO.test(l), elements: [] }
          dernier.sousListe.elements.push({ texte: l.replace(PUCE, '').replace(NUMERO, '') })
        } else {
          // Un autre type de puce au même niveau commence une nouvelle liste
          if ((NUMERO.test(l) ? true : false) !== numerotee) break
          liste.elements.push({ texte: l.replace(numerotee ? NUMERO : PUCE, '') })
        }
        i++
      }
      blocs.push({ type: 'liste', liste })
      continue
    }
    const morceaux: string[] = []
    while (i < lignes.length) {
      const l = lignes[i].trim()
      if (!l || /^#{1,3}\s/.test(l) || estLigneTableau(l) || estElementListe(l) || estSeparateur(l)) break
      morceaux.push(l)
      i++
    }
    blocs.push({ type: 'paragraphe', texte: morceaux.join(' ') })
  }
  return regrouperEncadres(blocs)
}

// « ## À retenir » (ou Le piège, Astuce mémo) : les blocs qui suivent, jusqu'au
// titre suivant ou à une ligne de séparation, vont dans l'encadré.
function regrouperEncadres(blocs: Bloc[]): Bloc[] {
  const resultat: Bloc[] = []
  let encadre: Extract<Bloc, { type: 'encadre' }> | null = null
  for (const b of blocs) {
    const genre = b.type === 'titre' && b.niveau === 2 ? ENCADRES[b.texte.trim().replace(/\s*:$/, '').toLowerCase()] : undefined
    if (genre && b.type === 'titre') {
      encadre = { type: 'encadre', genre, titre: b.texte.trim().replace(/\s*:$/, ''), blocs: [] }
      resultat.push(encadre)
    } else if (encadre && b.type !== 'titre' && b.type !== 'separateur') {
      encadre.blocs.push(b)
    } else {
      encadre = null
      resultat.push(b)
    }
  }
  return resultat
}

// **gras** et *italique* à l'intérieur d'une ligne
function enLigne(texte: string): ReactNode[] {
  const resultat: ReactNode[] = []
  const motif = /\*\*(.+?)\*\*|\*(.+?)\*/g
  let dernier = 0
  let m: RegExpExecArray | null
  while ((m = motif.exec(texte))) {
    if (m.index > dernier) resultat.push(texte.slice(dernier, m.index))
    resultat.push(m[1] !== undefined ? <strong key={m.index}>{m[1]}</strong> : <em key={m.index}>{m[2]}</em>)
    dernier = motif.lastIndex
  }
  if (dernier < texte.length) resultat.push(texte.slice(dernier))
  return resultat
}

function AfficherListe({ liste }: { liste: Liste }) {
  const Balise = liste.numerotee ? 'ol' : 'ul'
  return (
    <Balise>
      {liste.elements.map((e, k) => (
        <li key={k}>
          {enLigne(e.texte)}
          {e.sousListe && <AfficherListe liste={e.sousListe} />}
        </li>
      ))}
    </Balise>
  )
}

const ICONES_ENCADRE: Record<TypeEncadre, () => ReactNode> = {
  retenir: () => <IconeRetenir />,
  piege: () => <IconeAttention />,
  astuce: () => <IconeAmpoule />,
}

function AfficherBloc({ b }: { b: Bloc }) {
  switch (b.type) {
    case 'titre':
      return b.niveau === 2 ? <h2>{enLigne(b.texte)}</h2> : <h3>{enLigne(b.texte)}</h3>
    case 'liste':
      return <AfficherListe liste={b.liste} />
    case 'separateur':
      return <hr className="separateur-cours" />
    case 'tableau':
      return (
        <div className="tableau-cours-cadre" tabIndex={0} role="region" aria-label="Tableau (défile horizontalement)">
          <table className="tableau-cours">
            {b.entetes.length > 0 && (
              <thead>
                <tr>
                  {b.entetes.map((c, k) => (
                    <th key={k}>{enLigne(c)}</th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {b.lignes.map((l, k) => (
                <tr key={k}>
                  {l.map((c, j) => (
                    <td key={j}>{enLigne(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'encadre':
      return (
        <aside className={`encadre encadre-${b.genre}`}>
          {ICONES_ENCADRE[b.genre]()}
          <div className="encadre-corps">
            <strong className="encadre-titre">{b.titre}</strong>
            {b.blocs.map((x, n) => (
              <AfficherBloc key={n} b={x} />
            ))}
          </div>
        </aside>
      )
    default:
      return <p>{enLigne(b.texte)}</p>
  }
}

export function TexteCours({ texte }: { texte: string }) {
  return (
    <div className="texte-cours">
      {decouper(texte).map((b, n) => (
        <AfficherBloc key={n} b={b} />
      ))}
    </div>
  )
}
