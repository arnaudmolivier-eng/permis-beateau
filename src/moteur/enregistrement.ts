import type { Session } from '@supabase/supabase-js'
import { supabase } from '../compte/supabase'
import type { Lettre, Question } from './banque'

export type Reponse = { question: Question; donnee: Lettre | null } // null = question passée

export function estCorrecte(r: Reponse) {
  return r.donnee !== null && r.donnee === r.question.bonneReponse
}

// Entraînement : chaque réponse est enregistrée dès qu'elle est validée
export async function enregistrerReponse(session: Session, r: Reponse) {
  if (!supabase) return
  const { error } = await supabase.from('reponses').insert({
    user_id: session.user.id,
    question_id: r.question.id,
    reponse_donnee: r.donnee,
    correcte: estCorrecte(r),
  })
  if (error) throw error
}

// Examen blanc : enregistré à la fin, en une fois (l'examen puis ses réponses)
export async function enregistrerExamen(
  session: Session,
  permisId: string,
  reponses: Reponse[],
  fautesMax: number,
) {
  if (!supabase) return
  const score = reponses.filter(estCorrecte).length
  const fautes = reponses.length - score // une question passée compte comme une faute
  const { data: examen, error } = await supabase
    .from('examens')
    .insert({ user_id: session.user.id, permis_id: permisId, score, fautes, reussi: fautes <= fautesMax })
    .select('id')
    .single()
  if (error) throw error
  const { error: e2 } = await supabase.from('reponses').insert(
    reponses.map((r) => ({
      user_id: session.user.id,
      question_id: r.question.id,
      examen_id: examen.id,
      reponse_donnee: r.donnee,
      correcte: estCorrecte(r),
    })),
  )
  if (e2) {
    // On ne garde pas un examen sans ses réponses
    await supabase.from('examens').delete().eq('id', examen.id)
    throw e2
  }
}

// Bouton « Signaler une erreur » sur une question
export async function signalerErreur(questionId: string, message: string) {
  if (!supabase) throw new Error('Supabase non configuré')
  const { error } = await supabase.from('signalements').insert({ question_id: questionId, message })
  if (error) throw error
}
