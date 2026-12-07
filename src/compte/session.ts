import type { Session } from '@supabase/supabase-js'
import { useSyncExternalStore } from 'react'
import { transfererVersCompte } from './revises'
import { supabase } from './supabase'

// État de connexion partagé par tous les écrans.
// « chargement » : l'app vérifie encore si quelqu'un est connecté (quelques millisecondes).
type Etat = { chargement: boolean; session: Session | null; erreurLien: string | null }

let etat: Etat = { chargement: Boolean(supabase), session: null, erreurLien: null }
const abonnes = new Set<() => void>()

function changer(partiel: Partial<Etat>) {
  etat = { ...etat, ...partiel }
  abonnes.forEach((f) => f())
}

// Retire de l'adresse le code ou l'erreur renvoyés par le lien de l'email,
// puis affiche l'écran « Mon compte »
function nettoyerAdresse() {
  window.history.replaceState(null, '', window.location.pathname + '#/compte')
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

export function demarrerSession() {
  if (!supabase) return

  // Lien expiré ou déjà utilisé : Supabase renvoie une erreur dans l'adresse
  const parametres = new URLSearchParams(window.location.search)
  const erreur = parametres.get('error_description') || parametres.get('error')
  const retourDeLien = parametres.has('code') || Boolean(erreur)
  if (erreur) {
    changer({
      erreurLien:
        "Ce lien de connexion n'est plus valable (il a expiré ou a déjà servi). Demande un nouveau lien ci-dessous.",
    })
  }

  supabase.auth.onAuthStateChange((evenement, session) => {
    changer({ session, chargement: false })
    if (evenement === 'SIGNED_IN' && session) {
      // Hors du rappel, comme le recommande Supabase
      setTimeout(() => {
        transfererVersCompte(session).catch(() => {})
      }, 0)
    }
    if (evenement === 'INITIAL_SESSION' && retourDeLien) {
      if (!session && !erreur) {
        // Cas typique : lien ouvert dans un autre navigateur que celui où il a été demandé
        changer({
          erreurLien:
            "La connexion n'a pas abouti avec ce lien. Le lien doit être ouvert sur le même appareil et dans le même navigateur que là où tu l'as demandé. Redemande un lien ci-dessous.",
        })
      }
      nettoyerAdresse()
    }
  })
}

export function useSession() {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f)
      return () => abonnes.delete(f)
    },
    () => etat,
  )
}

export function oublierErreurLien() {
  changer({ erreurLien: null })
}
