import { useState } from 'react'
import { BarreNavigation } from '../composants/BarreNavigation'
import { IconeAmpoule, IconeRetour } from '../composants/Icones'
import { fiches, permis, themes } from '../donnees/exemple'

export function Fiche({ permisId, themeId }: { permisId: string; themeId: string }) {
  const [revise, setRevise] = useState(false)
  const index = Math.max(0, themes.findIndex((t) => t.id === themeId))
  const theme = themes[index]
  const p = permis.find((x) => x.id === permisId) ?? permis[0]
  const fiche = fiches.find((f) => f.themeId === theme.id)

  return (
    <div className="ecran">
      <header className="entete-retour">
        <a href={`#/cours/${p.id}`} className="bouton-carre" aria-label="Retour aux thèmes">
          <IconeRetour />
        </a>
        <span className="sous-titre-petit">
          {p.nom} · Thème {index + 1} sur {themes.length}
        </span>
      </header>

      <section className="fiche-intro">
        <h1 className="titre-ecran">{theme.nom}</h1>
        <p className="texte-intro">
          {fiche ? fiche.intro : 'La fiche de ce thème sera ajoutée depuis la page d’administration.'}
        </p>
      </section>

      {fiche && (
        <>
          <section className="tableau-signaux">
            {fiche.signaux.map((s) => (
              <div key={s.detail} className="ligne-signal">
                <div className="signal-code">{s.code}</div>
                <div className="signal-texte">
                  <span className="signal-sens">{s.signification}</span>
                  <span className="signal-detail">{s.detail}</span>
                </div>
              </div>
            ))}
          </section>

          <section className="astuce">
            <IconeAmpoule />
            <div className="astuce-corps">
              <strong className="astuce-titre">Astuce mémo</strong>
              <p className="astuce-texte">{fiche.astuce}</p>
            </div>
          </section>
        </>
      )}

      <section className="actions">
        <a href={`#/entrainement/${theme.id}`} className="bouton bouton-principal">
          S'entraîner sur ce thème · 10 questions
        </a>
        <button className="bouton bouton-secondaire" onClick={() => setRevise(!revise)} aria-pressed={revise}>
          {revise ? 'Révisé' : 'Marquer comme révisé'}
        </button>
      </section>

      <div className="espace" />
      <BarreNavigation actif="cours" />
    </div>
  )
}
