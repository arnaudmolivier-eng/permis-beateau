import { useEffect, useState } from 'react'
import { useSession } from './session'
import { supabase } from './supabase'

// Le compte connecté est-il administrateur ? (fonction est_admin() de la base)
// La réponse est gardée en mémoire pour ne pas redemander à chaque écran.
const memoire = new Map<string, Promise<boolean>>()

export async function estAdmin(): Promise<boolean> {
  if (!supabase) throw new Error('Supabase non configuré')
  const { data, error } = await supabase.rpc('est_admin')
  if (error) throw error
  return data === true
}

function estAdminMemorise(userId: string): Promise<boolean> {
  let p = memoire.get(userId)
  if (!p) {
    p = estAdmin().catch((e) => {
      memoire.delete(userId) // on retentera au prochain écran
      throw e
    })
    memoire.set(userId, p)
  }
  return p
}

// 'inconnu' pendant la vérification
export function useEstAdmin(): boolean | 'inconnu' {
  const { session, chargement } = useSession()
  const [resultat, setResultat] = useState<{ pour: string; admin: boolean } | null>(null)
  const userId = session?.user.id ?? null
  useEffect(() => {
    if (!userId) return
    let actif = true
    estAdminMemorise(userId)
      .then((admin) => actif && setResultat({ pour: userId, admin }))
      .catch(() => actif && setResultat({ pour: userId, admin: false }))
    return () => {
      actif = false
    }
  }, [userId])
  if (chargement) return 'inconnu'
  if (!userId) return false
  if (resultat?.pour !== userId) return 'inconnu'
  return resultat.admin
}
