import { useEffect, useState } from 'react'
import { BarreNavigation } from '../composants/BarreNavigation'
import { IconeAmpoule, IconeCours, IconeExamens, IconeRetour } from '../composants/Icones'
import { chargerRevises, ecrireLocal, enregistrerRevise, lireLocal } from '../compte/revises'
import { useSession } from '../compte/session'
import { TexteCours } from '../composants/TexteCours'
import { lienEntrainement, moduleDuTheme, themesDe, trouverPermis } from '../donnees/catalogue'
import { fiches } from '../donnees/exemple'
import { useFiches, type FicheCours } from '../moteur/fiches'
import { useApercu } from '../moteur/permis'

function trouver(permisId: string, themeId: string) {
  const p = trouverPermis(permisId)
  const themes = themesDe(p.id)
  const index = Math.max(0, themes.findIndex((t) => t.id === themeId))
  const theme = themes[index]
  const fiche = fiches.find((f) => f.themeId === theme.id)
  const module = moduleDuTheme(p.id, theme.id)
  return { index, total: themes.length, theme, p, fiche, module }
}

// « Marquer comme révisé » : sur le compte si connecté, sinon sur le téléphone
function useRevise(permisId: string, slug: string) {
  const { session, chargement } = useSession()
  const [revises, setRevises] = useState<string[]>(lireLocal)
  const [erreur, setErreur] = useState<string | null>(null)
  const revise = revises.includes(slug)

  // Connecté : les thèmes révisés viennent du compte. Sinon : du téléphone.
  useEffect(() => {
    if (chargement || !session) return
    let actif = true
    chargerRevises(permisId)
      .then((slugs) => actif && setRevises(slugs))
      .catch(() => actif && setErreur('Impossible de charger vos thèmes révisés. Vérifiez votre connexion.'))
    return () => {
      actif = false
    }
  }, [session, chargement, permisId])

  async function basculer() {
    const avant = revises
    const suivant = revise ? revises.filter((id) => id !== slug) : [...revises, slug]
    setRevises(suivant) // affichage immédiat, enregistrement ensuite
    setErreur(null)
    if (!session) return ecrireLocal(suivant)
    try {
      await enregistrerRevise(session, permisId, slug, !revise)
    } catch {
      setRevises(avant)
      setErreur("L'enregistrement a échoué. Vérifiez votre connexion et réessayez.")
    }
  }

  return { revise, basculer, erreur, session, chargement }
}

// Les thèmes du module Bonus n'ont pas de questions : pas de bouton « S'entraîner »
function aDesQuestions(permisId: string, slug: string) {
  return !moduleDuTheme(permisId, slug)?.horsExamen
}

function BoutonRevise({ etat }: { etat: ReturnType<typeof useRevise> }) {
  return (
    <button
      className={etat.revise ? 'bouton bouton-secondaire bouton-revise' : 'bouton bouton-secondaire'}
      onClick={etat.basculer}
      aria-pressed={etat.revise}
    >
      {etat.revise ? 'Révisé · annuler' : 'Marquer comme révisé'}
    </button>
  )
}

function SurTitre({ p, index, total, module }: ReturnType<typeof trouver>) {
  return (
    <span className="sous-titre-petit">
      {p.nom} · {module ? `${module.nom} · ` : ''}Thème {index + 1} sur {total}
    </span>
  )
}

// Écran d'un thème : 3 boutons (Cours, S'entraîner, Marquer comme révisé)
export function Theme({ permisId, themeId }: { permisId: string; themeId: string }) {
  const infos = trouver(permisId, themeId)
  const { theme, p, fiche } = infos
  const acces = useApercu(p.id)
  const ficheBase = useFiches(p.id, theme.id, acces.apercu, acces.pret)
  const coursDisponible = ficheBase.fiches.length > 0 || Boolean(fiche)
  const etatRevise = useRevise(p.id, theme.id)
  const { revise, erreur, session, chargement } = etatRevise

  return (
    <div className="ecran">
      <header className="entete-retour">
        <a href={`#/cours/${p.id}`} className="bouton-carre" aria-label="Retour aux thèmes">
          <IconeRetour />
        </a>
        <SurTitre {...infos} />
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
        {aDesQuestions(p.id, theme.id) && (
          <a href={lienEntrainement(p.id, theme.id)} className="bouton bouton-secondaire">
            <IconeExamens taille={20} />
            S'entraîner sur ce thème · 10 questions
          </a>
        )}
        <BoutonRevise etat={etatRevise} />
        {erreur && <p className="message-erreur">{erreur}</p>}
        {!session && !chargement && (
          <a href="#/compte" className="message-info">
            <span className="lien-souligne">Connectez-vous</span> pour retrouver votre progression sur tous vos appareils.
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
        {fiche.statut !== 'publie' && <span className="etiquette etiquette-brouillon">Brouillon · visible par vous seul</span>}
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
  const infos = trouver(permisId, themeId)
  const { theme, p, fiche } = infos
  const acces = useApercu(p.id)
  const { chargement, fiches: fichesBase } = useFiches(p.id, theme.id, acces.apercu, acces.pret)
  const depuisBase = fichesBase.length > 0
  const etatRevise = useRevise(p.id, theme.id)
  // Boutons de la maquette en bas de fiche (fiches organisées en modules : CRR)
  const boutonsEnBas = depuisBase && Boolean(infos.module)

  return (
    <div className="ecran">
      <header className="entete-retour">
        <a href={`#/cours/${p.id}/${theme.id}`} className="bouton-carre" aria-label="Retour au thème">
          <IconeRetour />
        </a>
        <SurTitre {...infos} />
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

      {boutonsEnBas && (
        <section className="actions">
          {aDesQuestions(p.id, theme.id) && (
            <a href={lienEntrainement(p.id, theme.id)} className="bouton bouton-principal">
              <IconeExamens taille={20} />
              S'entraîner sur ce thème · 10 questions
            </a>
          )}
          <BoutonRevise etat={etatRevise} />
          {etatRevise.erreur && <p className="message-erreur">{etatRevise.erreur}</p>}
        </section>
      )}

      <div className="espace espace-min" />
      <BarreNavigation actif="cours" />
    </div>
  )
}
