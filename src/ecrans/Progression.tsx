import { BarreNavigation } from '../composants/BarreNavigation'
import { derniersExamens, permisActif, statistiques, themes } from '../donnees/exemple'

const HAUTEUR_GRAPHIQUE = 150 // px pour un score de 40/40 environ

export function Progression() {
  const total = permisActif.nbQuestionsExamen
  const seuil = total - permisActif.fautesMax
  const echelle = 3.5 // px par point, comme la maquette
  // Points faibles : seulement si l'utilisateur a déjà répondu à des questions
  const pointsFaibles =
    statistiques.questionsVues > 0 ? [...themes].sort((a, b) => a.maitrise - b.maitrise).slice(0, 3) : []

  return (
    <div className="ecran">
      <header className="entete-accueil entete-progres">
        <p className="sous-titre">Permis {permisActif.nom.toLowerCase()}</p>
        <h1 className="titre-ecran">Ta progression</h1>
      </header>

      <section className="chiffres">
        <div className="chiffre">
          <span className="chiffre-valeur">{statistiques.examensPasses}</span>
          <span className="chiffre-libelle">examens blancs</span>
        </div>
        <div className="chiffre">
          <span className="chiffre-valeur">{statistiques.examensReussis}</span>
          <span className="chiffre-libelle">réussis</span>
        </div>
        <div className="chiffre">
          <span className="chiffre-valeur">{statistiques.questionsVues}</span>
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
            <p>Tes scores s'afficheront ici, avec le seuil de réussite ({seuil}/{total}).</p>
            <a href="#/examen" className="bouton bouton-secondaire bouton-48">
              Lancer un examen blanc
            </a>
          </div>
        ) : (
        <>
        <div className="graphique" style={{ height: HAUTEUR_GRAPHIQUE }}>
          <div className="seuil" style={{ bottom: Math.round(seuil * echelle) }} />
          <span className="seuil-libelle" style={{ bottom: Math.round(seuil * echelle) + 4 }}>
            Réussite {seuil}
          </span>
          {derniersExamens.map((score, i) => (
            <div key={i} className="colonne">
              <span className="colonne-score">{score}</span>
              <div
                className={score >= seuil ? 'colonne-barre reussie' : 'colonne-barre'}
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
            <p>Entraîne-toi sur quelques thèmes : ceux où tu fais le plus d'erreurs apparaîtront ici.</p>
          </div>
        )}
        {pointsFaibles.map((t) => (
          <a key={t.id} href={`#/cours/fluvial/${t.id}`} className="point-faible">
            <div className="point-faible-haut">
              <span className="point-faible-nom">{t.nom}</span>
              <span className="point-faible-pct">{t.maitrise}% de bonnes réponses</span>
            </div>
            <div className="piste">
              <div className="barre barre-rouge" style={{ width: `${t.maitrise}%` }} />
            </div>
          </a>
        ))}
        {pointsFaibles.length > 0 && (
          <a href="#/entrainement/erreurs" className="bouton bouton-principal bouton-48">
            Réviser mes erreurs
          </a>
        )}
      </section>

      <div className="espace espace-min" />
      <BarreNavigation actif="progres" />
    </div>
  )
}
