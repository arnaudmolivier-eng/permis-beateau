import { BarreNavigation } from '../composants/BarreNavigation'
import { IconeChrono, IconeCompte } from '../composants/Icones'
import { Logo } from '../composants/Logo'
import { useSession } from '../compte/session'
import { permis, permisActif, themes } from '../donnees/exemple'
import { useProgression } from '../moteur/progression'

export function Accueil() {
  const { session } = useSession()
  const progression = useProgression(permisActif.id)
  const progressionGlobale = progression.globale

  return (
    <div className="ecran">
      <header className="entete-accueil">
        <div className="marque-ligne">
          <div className="marque">
            <Logo />
            <span className="marque-nom">BALISA</span>
          </div>
          <a
            href="#/compte"
            className={session ? 'bouton-carre bouton-compte connecte' : 'bouton-carre bouton-compte'}
            aria-label={session ? 'Mon compte' : 'Se connecter'}
          >
            <IconeCompte />
          </a>
        </div>
        <p className="sous-titre">Bonjour Matelot</p>
        <h1 className="titre-ecran">Ta préparation</h1>
      </header>

      <nav className="pastilles" aria-label="Choix du permis">
        {permis.map((p) => (
          <button
            key={p.id}
            className={p.id === permisActif.id ? 'pastille active' : 'pastille'}
            disabled={!p.actif}
            aria-pressed={p.id === permisActif.id}
          >
            {p.actif ? p.nom : `${p.nom} · bientôt`}
          </button>
        ))}
      </nav>

      <section className="carte-hero">
        <div className="carte-hero-haut">
          <div>
            <p className="carte-hero-surtitre">Permis plaisance</p>
            <h2 className="carte-hero-titre">Option eaux intérieures</h2>
          </div>
          <div className="jauge" aria-label={`Progression globale : ${progressionGlobale} %`}>
            {progressionGlobale}%
          </div>
        </div>
        <p className="carte-hero-texte">
          Examen théorique : QCM de {permisActif.nbQuestionsExamen} questions, {permisActif.fautesMax} fautes
          maximum.
        </p>
        <a href="#/examen" className="bouton bouton-blanc">
          <IconeChrono />
          Lancer un examen blanc
        </a>
      </section>

      <section className="section-themes">
        <div className="section-titre-ligne">
          <h2 className="section-titre">Entraînement par thème</h2>
          <a href="#/progres" className="lien-voir-tout">
            Voir tout
          </a>
        </div>
        {themes.map((t) => {
          const maitrise = progression.themes.get(t.id)?.maitrise ?? 0
          return (
          <a key={t.id} href={`#/cours/fluvial/${t.id}`} className="ligne-theme">
            <div className="pastille-code">{t.code}</div>
            <div className="ligne-theme-corps">
              <div className="ligne-theme-haut">
                <span className="ligne-theme-nom">{t.nom}</span>
                <span className="ligne-theme-pct">{maitrise}%</span>
              </div>
              <div className="piste">
                <div className="barre" style={{ width: `${maitrise}%` }} />
              </div>
            </div>
          </a>
          )
        })}
      </section>

      <div className="espace" />
      <BarreNavigation actif="accueil" />
    </div>
  )
}
