import { BarreNavigation } from '../composants/BarreNavigation'
import { lienErreurs, lienExamen, themesDe } from '../donnees/catalogue'
import { usePermis } from '../moteur/permis'
import { useProgression } from '../moteur/progression'

const HAUTEUR_GRAPHIQUE = 150 // px pour un score de 40/40 environ

export function Progression() {
  const { permis: permisActif } = usePermis() // le permis choisi sur l'Accueil
  const themes = themesDe(permisActif.id)
  const total = permisActif.nbQuestionsExamen
  // Seuil de réussite (null tant qu'il n'est pas fixé, CRR)
  const seuil = permisActif.fautesMax !== null ? total - permisActif.fautesMax : null
  const echelle = 140 / total // px par point : 3,5 pour 40 questions, comme la maquette
  const p = useProgression(permisActif.id)
  const derniersExamens = p.derniersExamens
  // Points faibles : les 3 thèmes au plus faible taux de bonnes réponses,
  // parmi ceux où l'utilisateur a déjà répondu
  const pointsFaibles = themes
    .map((t) => ({ ...t, taux: p.themes.get(t.id)?.taux ?? 0, reponses: p.themes.get(t.id)?.reponses ?? 0 }))
    .filter((t) => t.reponses > 0 && t.taux < 100)
    .sort((a, b) => a.taux - b.taux)
    .slice(0, 3)

  return (
    <div className="ecran">
      <header className="entete-accueil entete-progres">
        <p className="sous-titre">
          {permisActif.id === 'crr' ? 'CRR · radio VHF' : `Permis ${permisActif.nom.toLowerCase()}`}
        </p>
        <h1 className="titre-ecran">Votre progression</h1>
      </header>

      {!p.chargement && !p.connecte && (
        <a href="#/compte" className="message-info message-marge">
          <span className="lien-souligne">Connectez-vous</span> pour enregistrer vos examens et suivre votre progression.
        </a>
      )}
      {p.erreur && <p className="message-erreur message-marge">{p.erreur}</p>}

      <section className="chiffres">
        <div className="chiffre">
          <span className="chiffre-valeur">{p.examensPasses}</span>
          <span className="chiffre-libelle">examens blancs</span>
        </div>
        <div className="chiffre">
          <span className="chiffre-valeur">{p.examensReussis}</span>
          <span className="chiffre-libelle">réussis</span>
        </div>
        <div className="chiffre">
          <span className="chiffre-valeur">{p.questionsVues}</span>
          <span className="chiffre-libelle">questions vues</span>
        </div>
      </section>

      <section className="carte-blanche">
        <div className="section-titre-ligne">
          <h2 className="carte-titre">Derniers examens blancs</h2>
          <span className="legende-petite">sur {total}</span>
        </div>
        {derniersExamens.length === 0 ? (
          <div className="etat-vide">
            <strong>Aucun examen blanc pour l'instant</strong>
            <p>
              Vos scores s'afficheront ici{seuil !== null ? `, avec le seuil de réussite (${seuil}/${total})` : ''}.
            </p>
            <a href={lienExamen(permisActif.id)} className="bouton bouton-secondaire bouton-48">
              Lancer un examen blanc
            </a>
          </div>
        ) : (
        <>
        <div className="graphique" style={{ height: HAUTEUR_GRAPHIQUE }}>
          {seuil !== null && (
            <>
              <div className="seuil" style={{ bottom: Math.round(seuil * echelle) }} />
              <span className="seuil-libelle" style={{ bottom: Math.round(seuil * echelle) + 4 }}>
                Réussite {seuil}
              </span>
            </>
          )}
          {derniersExamens.map(({ id, score, reussi }) => (
            <div key={id} className="colonne">
              <span className="colonne-score">{score}</span>
              <div
                className={reussi ? 'colonne-barre reussie' : 'colonne-barre'}
                style={{ height: Math.round(score * echelle) }}
              />
            </div>
          ))}
        </div>
        <div className="legende">
          <span className="legende-item">
            <span className="legende-carre reussie" />
            Réussi
          </span>
          <span className="legende-item">
            <span className="legende-carre" />
            Échoué
          </span>
        </div>
        </>
        )}
      </section>

      <section className="carte-blanche">
        <h2 className="carte-titre">Points faibles à revoir</h2>
        {pointsFaibles.length === 0 && (
          <div className="etat-vide">
            <strong>Rien à revoir pour l'instant</strong>
            <p>
              {p.questionsVues > 0
                ? "Aucune erreur dans vos réponses à ce jour."
                : "Entraînez-vous sur quelques thèmes : ceux où vous faites le plus d'erreurs apparaîtront ici."}
            </p>
          </div>
        )}
        {pointsFaibles.map((t) => (
          <a key={t.id} href={`#/cours/${permisActif.id}/${t.id}`} className="point-faible">
            <div className="point-faible-haut">
              <span className="point-faible-nom">{t.nom}</span>
              <span className="point-faible-pct">{t.taux}% de bonnes réponses</span>
            </div>
            <div className="piste">
              <div className="barre barre-rouge" style={{ width: `${t.taux}%` }} />
            </div>
          </a>
        ))}
        {pointsFaibles.length > 0 && (
          <a href={lienErreurs(permisActif.id)} className="bouton bouton-principal bouton-48">
            Réviser mes erreurs
          </a>
        )}
      </section>

      <div className="espace espace-min" />
      <BarreNavigation actif="progres" />
    </div>
  )
}
