import { lazy, Suspense, useEffect, useState } from 'react'
import { Accueil } from './ecrans/Accueil'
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
      return <Examen key={adresse} mode={{ type: 'examen' }} />
    case 'entrainement':
      // #/entrainement/erreurs → questions ratées, #/entrainement/feux → un thème
      return (
        <Examen
          key={adresse}
          mode={morceaux[1] === 'erreurs' || !morceaux[1] ? { type: 'erreurs' } : { type: 'theme', slug: morceaux[1] }}
        />
      )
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
