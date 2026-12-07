import { useEffect, useState } from 'react'
import { Accueil } from './ecrans/Accueil'
import { ChoixOption, ListeThemes } from './ecrans/Cours'
import { Examen } from './ecrans/Examen'
import { Fiche } from './ecrans/Fiche'
import { Progression } from './ecrans/Progression'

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
      // #/cours → choix de l'option, #/cours/fluvial → thèmes, #/cours/fluvial/feux → fiche
      if (!morceaux[1]) return <ChoixOption />
      if (!morceaux[2]) return <ListeThemes permisId={morceaux[1]} />
      return <Fiche key={morceaux[2]} permisId={morceaux[1]} themeId={morceaux[2]} />
    case 'examen':
    case 'entrainement':
      return <Examen key={adresse} />
    case 'progres':
      return <Progression />
    default:
      return <Accueil />
  }
}

export default App
