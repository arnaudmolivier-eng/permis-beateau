import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { demarrerSession } from './compte/session'

// Vérifie si quelqu'un est connecté (et termine la connexion si on arrive depuis le lien de l'email)
demarrerSession()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Rend l'app installable et utilisable hors ligne (uniquement en version en ligne)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  })
}
