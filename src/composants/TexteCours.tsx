import type { ReactNode } from 'react'

// Affiche le texte d'une fiche de cours écrit avec une mise en forme simple
// (un « Markdown » réduit, sans bibliothèque) :
//   ## Titre           ### Sous-titre
//   - élément de liste 1. liste numérotée
//   **gras**           *italique*
//   | Signal | Sens |  tableau (une ligne par rangée, la 1re = en-têtes)
// Une ligne vide sépare deux paragraphes.
// Le texte est transformé en éléments React : aucun HTML n'est injecté.

type Bloc =
  | { type: 'titre'; niveau: 2 | 3; texte: string }
  | { type: 'liste'; numerotee: boolean; elements: string[] }
  | { type: 'tableau'; entetes: string[]; lignes: string[][] }
  | { type: 'paragraphe'; texte: string }

const estLigneTableau = (l: string) => l.startsWith('|')
const estSeparateurTableau = (l: string) => /^\|?[\s:|-]+\|?$/.test(l) && l.includes('-')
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
    const puce = /^[-*•]\s+/
    const numero = /^\d+[.)]\s+/
    if (puce.test(ligne) || numero.test(ligne)) {
      const numerotee = numero.test(ligne)
      const motif = numerotee ? numero : puce
      const elements: string[] = []
      while (i < lignes.length && motif.test(lignes[i].trim())) {
        elements.push(lignes[i].trim().replace(motif, ''))
        i++
      }
      blocs.push({ type: 'liste', numerotee, elements })
      continue
    }
    const morceaux: string[] = []
    while (i < lignes.length) {
      const l = lignes[i].trim()
      if (!l || /^#{1,3}\s/.test(l) || estLigneTableau(l) || puce.test(l) || numero.test(l)) break
      morceaux.push(l)
      i++
    }
    blocs.push({ type: 'paragraphe', texte: morceaux.join(' ') })
  }
  return blocs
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

export function TexteCours({ texte }: { texte: string }) {
  return (
    <div className="texte-cours">
      {decouper(texte).map((b, n) => {
        switch (b.type) {
          case 'titre':
            return b.niveau === 2 ? <h2 key={n}>{enLigne(b.texte)}</h2> : <h3 key={n}>{enLigne(b.texte)}</h3>
          case 'liste': {
            const Balise = b.numerotee ? 'ol' : 'ul'
            return (
              <Balise key={n}>
                {b.elements.map((e, k) => (
                  <li key={k}>{enLigne(e)}</li>
                ))}
              </Balise>
            )
          }
          case 'tableau':
            return (
              <div key={n} className="tableau-cours-cadre">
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
          default:
            return <p key={n}>{enLigne(b.texte)}</p>
        }
      })}
    </div>
  )
}
