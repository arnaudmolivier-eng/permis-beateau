import { useState } from 'react'
import { BarreNavigation } from '../composants/BarreNavigation'
import { IconeAmpoule, IconeCours, IconeExamens, IconeRetour } from '../composants/Icones'
import { fiches, permis, themes } from '../donnees/exemple'

// Thèmes marqués « révisés », gardés sur le téléphone en attendant les comptes (étape 4)
const CLE_REVISES = 'balisa-themes-revises'

function lireRevises(): string[] {
  try {
    return JSON.parse(localStorage.getItem(CLE_REVISES) ?? '[]')
  } catch {
    return []
  }
}

function trouver(permisId: string, themeId: string) {
  const index = Math.max(0, themes.findIndex((t) => t.id === themeId))
  const theme = themes[index]
  const p = permis.find((x) => x.id === permisId) ?? permis[0]
  const fiche = fiches.find((f) => f.themeId === theme.id)
  return { index, theme, p, fiche }
}

// Écran d'un thème : 3 boutons (Cours, S'entraîner, Marquer comme révisé)
export function Theme({ permisId, themeId }: { permisId: string; themeId: string }) {
  const { index, theme, p, fiche } = trouver(permisId, themeId)
  const [revises, setRevises] = useState(lireRevises)
  const revise = revises.includes(theme.id)

  function basculerRevise() {
    const suivant = revise ? revises.filter((id) => id !== theme.id) : [...revises, theme.id]
    setRevises(suivant)
    try {
      localStorage.setItem(CLE_REVISES, JSON.stringify(suivant))
    } catch {
      // stockage indisponible : l'état reste valable jusqu'à la fermeture de l'écran
    }
  }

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
        <div className="pastille-code pastille-code-grande">{theme.code}</div>
        <h1 className="titre-ecran">{theme.nom}</h1>
        <div className="etiquettes">
          <span className="etiquette">{fiche ? 'Cours disponible' : 'Cours à venir'}</span>
          {revise && <span className="etiquette etiquette-revise">Révisé</span>}
        </div>
      </section>

      <section className="actions">
        <a href={`#/cours/${p.id}/${theme.id}/cours`} className="bouton bouton-principal">
          <IconeCours taille={20} />
          Cours
        </a>
        <a href={`#/entrainement/${theme.id}`} className="bouton bouton-secondaire">
          <IconeExamens taille={20} />
          S'entraîner sur ce thème
        </a>
        <button
          className={revise ? 'bouton bouton-secondaire bouton-revise' : 'bouton bouton-secondaire'}
          onClick={basculerRevise}
          aria-pressed={revise}
        >
          {revise ? 'Révisé · annuler' : 'Marquer comme révisé'}
        </button>
      </section>

      <div className="espace" />
      <BarreNavigation actif="cours" />
    </div>
  )
}

// Page « Cours » d'un thème : affiche le contenu rédigé par le porteur du projet
export function Fiche({ permisId, themeId }: { permisId: string; themeId: string }) {
  const { index, theme, p, fiche } = trouver(permisId, themeId)

  return (
    <div className="ecran">
      <header className="entete-retour">
        <a href={`#/cours/${p.id}/${theme.id}`} className="bouton-carre" aria-label="Retour au thème">
          <IconeRetour />
        </a>
        <span className="sous-titre-petit">
          {p.nom} · Thème {index + 1} sur {themes.length}
        </span>
      </header>

      <section className="fiche-intro">
        <h1 className="titre-ecran">{theme.nom}</h1>
        {fiche && <p className="texte-intro">{fiche.intro}</p>}
      </section>

      {fiche ? (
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
      ) : (
        <section className="carte-vide">
          <IconeCours taille={32} />
          <strong>Le cours de ce thème arrive bientôt</strong>
          <p>Le contenu est en cours de rédaction.</p>
        </section>
      )}

      <div className="espace espace-min" />
      <BarreNavigation actif="cours" />
    </div>
  )
}
