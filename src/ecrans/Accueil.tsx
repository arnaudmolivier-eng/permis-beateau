import { BarreNavigation } from '../composants/BarreNavigation'
import { IconeChrono, IconeCompte } from '../composants/Icones'
import { Logo } from '../composants/Logo'
import { useSession } from '../compte/session'
import { lienExamen, modulesDe, themesDe } from '../donnees/catalogue'
import type { Permis, Theme } from '../donnees/exemple'
import { choisirPermis, usePermis } from '../moteur/permis'
import { useProgression, type Progression } from '../moteur/progression'

// Textes de la carte principale, selon le permis
function textesHero(p: Permis) {
  if (p.id === 'crr') {
    const seuil = p.fautesMax !== null ? `, ${p.fautesMax} faute${p.fautesMax > 1 ? 's' : ''} maximum` : ''
    return {
      surtitre: 'Radio VHF marine',
      titre: 'Certificat restreint (CRR)',
      texte: `Examen théorique : QCM de ${p.nbQuestionsExamen} questions, ${p.secondesParQuestion ?? 22} secondes par question${seuil}.`,
    }
  }
  return {
    surtitre: 'Permis plaisance',
    titre: 'Option eaux intérieures',
    texte: `Examen théorique : QCM de ${p.nbQuestionsExamen} questions, ${p.fautesMax ?? 0} fautes maximum.`,
  }
}

function LigneTheme({ t, permisId, progression }: { t: Theme; permisId: string; progression: Progression }) {
  const maitrise = progression.themes.get(t.id)?.maitrise ?? 0
  return (
    <a href={`#/cours/${permisId}/${t.id}`} className="ligne-theme">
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
}

export function Accueil() {
  const { session } = useSession()
  const { permis: permisChoisi, liste, accessible, apercu } = usePermis()
  const progression = useProgression(permisChoisi.id)
  const progressionGlobale = progression.globale
  const hero = textesHero(permisChoisi)
  const modules = modulesDe(permisChoisi.id)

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
        <p className="sous-titre">Préparez avec rigueur, naviguez avec assurance</p>
        <h1 className="titre-ecran">Votre préparation</h1>
      </header>

      <nav className="pastilles" aria-label="Choix du permis">
        {liste.map((p) => (
          <button
            key={p.id}
            className={p.id === permisChoisi.id ? 'pastille active' : 'pastille'}
            disabled={!accessible(p.id)}
            aria-pressed={p.id === permisChoisi.id}
            onClick={() => choisirPermis(p.id)}
          >
            {accessible(p.id) ? p.nom : `${p.nom} · bientôt`}
          </button>
        ))}
      </nav>

      {apercu(permisChoisi.id) && (
        <p className="message-info message-marge apercu-admin">
          <strong>Aperçu administrateur.</strong> Ce permis n'est pas encore ouvert au public : vous voyez aussi les
          fiches et les questions en brouillon.
        </p>
      )}

      <section className="carte-hero">
        <div className="carte-hero-haut">
          <div>
            <p className="carte-hero-surtitre">{hero.surtitre}</p>
            <h2 className="carte-hero-titre">{hero.titre}</h2>
          </div>
          <div className="jauge" aria-label={`Progression globale : ${progressionGlobale} %`}>
            {progressionGlobale}%
          </div>
        </div>
        <p className="carte-hero-texte">{hero.texte}</p>
        <a href={lienExamen(permisChoisi.id)} className="bouton bouton-blanc">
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
        {modules
          ? modules.map((m) => (
              <div key={m.id} className="groupe-module">
                <h3 className="titre-module">{m.nom}</h3>
                {m.themes.map((t) => (
                  <LigneTheme key={t.id} t={t} permisId={permisChoisi.id} progression={progression} />
                ))}
              </div>
            ))
          : themesDe(permisChoisi.id).map((t) => (
              <LigneTheme key={t.id} t={t} permisId={permisChoisi.id} progression={progression} />
            ))}
      </section>

      <div className="espace" />
      <BarreNavigation actif="accueil" />
    </div>
  )
}
