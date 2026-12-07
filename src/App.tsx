import { useEffect, useState } from 'react'
import { Accueil } from './ecrans/Accueil'
import { Examen } from './ecrans/Examen'
import { Fiche } from './ecrans/Fiche'
import { Progression } from './ecrans/Progression'

// Navigation simple par l'adresse (#/progres, #/cours/signaux-sonores…),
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
      return <Fiche key={morceaux[1]} themeId={morceaux[1] ?? 'signaux-sonores'} />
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
