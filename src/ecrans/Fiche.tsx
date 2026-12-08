import { useEffect, useState } from 'react'
import { BarreNavigation } from '../composants/BarreNavigation'
import { IconeAmpoule, IconeCours, IconeExamens, IconeRetour } from '../composants/Icones'
import { chargerRevises, ecrireLocal, enregistrerRevise, lireLocal } from '../compte/revises'
import { useSession } from '../compte/session'
import { TexteCours } from '../composants/TexteCours'
import { fiches, permis, themes } from '../donnees/exemple'
import { useFiches, type FicheCours } from '../moteur/fiches'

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
  const ficheBase = useFiches(p.id, theme.id)
  const coursDisponible = ficheBase.fiches.length > 0 || Boolean(fiche)
  const { session, chargement } = useSession()
  const [revises, setRevises] = useState<string[]>(lireLocal)
  const [erreur, setErreur] = useState<string | null>(null)
  const revise = revises.includes(theme.id)

  // Connecté : les thèmes révisés viennent du compte. Sinon : du téléphone.
  useEffect(() => {
    if (chargement || !session) return
    let actif = true
    chargerRevises(p.id)
      .then((slugs) => actif && setRevises(slugs))
      .catch(() => actif && setErreur('Impossible de charger tes thèmes révisés. Vérifie ta connexion.'))
    return () => {
      actif = false
    }
  }, [session, chargement, p.id])

  async function basculerRevise() {
    const avant = revises
    const suivant = revise ? revises.filter((id) => id !== theme.id) : [...revises, theme.id]
    setRevises(suivant) // affichage immédiat, enregistrement ensuite
    setErreur(null)
    if (!session) return ecrireLocal(suivant)
    try {
      await enregistrerRevise(session, p.id, theme.id, !revise)
    } catch {
      setRevises(avant)
      setErreur("L'enregistrement a échoué. Vérifie ta connexion et réessaie.")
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
          <span className="etiquette">{coursDisponible ? 'Cours disponible' : 'Cours à venir'}</span>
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
          S'entraîner sur ce thème · 10 questions
        </a>
        <button
          className={revise ? 'bouton bouton-secondaire bouton-revise' : 'bouton bouton-secondaire'}
          onClick={basculerRevise}
          aria-pressed={revise}
        >
          {revise ? 'Révisé · annuler' : 'Marquer comme révisé'}
        </button>
        {erreur && <p className="message-erreur">{erreur}</p>}
        {!session && !chargement && (
          <a href="#/compte" className="message-info">
            <span className="lien-souligne">Connecte-toi</span> pour retrouver ta progression sur tous tes appareils.
          </a>
        )}
      </section>

      <div className="espace" />
      <BarreNavigation actif="cours" />
    </div>
  )
}

// Une fiche rédigée dans la page d'administration
function BlocFiche({ fiche, afficherTitre }: { fiche: FicheCours; afficherTitre: boolean }) {
  return (
    <>
      <section className="fiche-cours">
        {afficherTitre && <h2 className="fiche-cours-titre">{fiche.titre}</h2>}
        <TexteCours texte={fiche.contenu} />
      </section>
      {fiche.astuce?.trim() && (
        <section className="astuce">
          <IconeAmpoule />
          <div className="astuce-corps">
            <strong className="astuce-titre">Astuce mémo</strong>
            <p className="astuce-texte">{fiche.astuce}</p>
          </div>
        </section>
      )}
    </>
  )
}

// Page « Cours » d'un thème : affiche les fiches publiées depuis l'administration.
// Tant qu'aucune fiche n'est publiée pour ce thème, l'exemple de la maquette reste affiché.
export function Fiche({ permisId, themeId }: { permisId: string; themeId: string }) {
  const { index, theme, p, fiche } = trouver(permisId, themeId)
  const { chargement, fiches: fichesBase } = useFiches(p.id, theme.id)
  const depuisBase = fichesBase.length > 0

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
        {!chargement && !depuisBase && fiche && <p className="texte-intro">{fiche.intro}</p>}
      </section>

      {chargement ? (
        <p className="texte-intro centre">Chargement…</p>
      ) : depuisBase ? (
        fichesBase.map((f) => (
          <BlocFiche key={f.id} fiche={f} afficherTitre={fichesBase.length > 1 || f.titre !== theme.nom} />
        ))
      ) : fiche ? (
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
