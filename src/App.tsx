import { lazy, Suspense, useEffect, useState } from 'react'
import { Accueil } from './ecrans/Accueil'
import { estPermis } from './donnees/catalogue'
import { Compte } from './ecrans/Compte'
import { ChoixOption, ListeThemes } from './ecrans/Cours'
import { Examen } from './ecrans/Examen'
import { Fiche, Theme } from './ecrans/Fiche'
import { Progression } from './ecrans/Progression'

// La page d'administration n'est téléchargée que lorsqu'on l'ouvre
const Admin = lazy(() => import('./admin/Admin').then((m) => ({ default: m.Admin })))

// Navigation simple par l'adresse (#/progres, #/cours/fluvial…),
// sans bibliothèque supplémentaire. Le bouton retour du téléphone fonctionne.
function lireAdresse() {
  return window.location.hash.replace(/^#/, '') || '/'
}

function App() {
  const [adresse, setAdresse] = useState(lireAdresse)

  useEffect(() => {
    const surChangement = () => {
      setAdresse(lireAdresse())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', surChangement)
    return () => window.removeEventListener('hashchange', surChangement)
  }, [])

  const morceaux = adresse.split('/').filter(Boolean)

  switch (morceaux[0]) {
    case 'cours':
      // #/cours → choix de l'option, #/cours/fluvial → thèmes,
      // #/cours/fluvial/feux → écran du thème, #/cours/fluvial/feux/cours → contenu du cours
      if (!morceaux[1]) return <ChoixOption />
      if (!morceaux[2]) return <ListeThemes permisId={morceaux[1]} />
      if (morceaux[3] === 'cours') return <Fiche permisId={morceaux[1]} themeId={morceaux[2]} />
      return <Theme key={morceaux[2]} permisId={morceaux[1]} themeId={morceaux[2]} />
    case 'examen':
      // #/examen → examen blanc fluvial, #/examen/crr → examen blanc CRR
      return (
        <Examen key={adresse} mode={{ type: 'examen', permisId: estPermis(morceaux[1]) ? morceaux[1] : 'fluvial' }} />
      )
    case 'entrainement': {
      // #/entrainement/erreurs → questions ratées, #/entrainement/feux → un thème (fluvial)
      // #/entrainement/crr/erreurs, #/entrainement/crr/crr-mayday → idem pour un autre permis
      const avecPermis = estPermis(morceaux[1])
      const permisId = avecPermis ? morceaux[1] : 'fluvial'
      const suite = avecPermis ? morceaux[2] : morceaux[1]
      return (
        <Examen
          key={adresse}
          mode={suite === 'erreurs' || !suite ? { type: 'erreurs', permisId } : { type: 'theme', slug: suite, permisId }}
        />
      )
    }
    case 'admin':
      // Page d'administration (réservée aux comptes administrateurs)
      return (
        <Suspense fallback={<p className="texte-intro centre">Chargement…</p>}>
          <Admin chemin={morceaux.slice(1)} />
        </Suspense>
      )
    case 'compte':
      return <Compte />
    case 'progres':
      return <Progression />
    default:
      return <Accueil />
  }
}

export default App
