import { useEffect, useState } from 'react'
import { supabase } from '../compte/supabase'
import { themesDe, trouverPermis } from '../donnees/catalogue'
import { chargerPermisBase } from '../moteur/permis'
import { messageErreur } from './donnees'

// Réglages des permis (table « permis ») : seuil de réussite et ouverture au public.
// Le nombre de questions et le temps par question viennent du script SQL du permis.

type LignePermis = {
  id: string
  nom: string
  actif: boolean
  nb_questions_examen: number | null
  fautes_max: number | null
  secondes_par_question?: number | null
}

function sb() {
  if (!supabase) throw new Error('Supabase non configuré')
  return supabase
}

export function Reglages() {
  const [lignes, setLignes] = useState<LignePermis[] | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    sb()
      .from('permis')
      .select('*')
      .order('ordre')
      .then(({ data, error }) => (error ? setErreur(messageErreur(error)) : setLignes((data ?? []) as LignePermis[])))
  }, [])

  return (
    <>
      <section className="adm-barre-titre">
        <h1 className="titre-ecran">Réglages des permis</h1>
      </section>
      <p className="texte-aide adm-marge">
        Le seuil de réussite est le nombre de fautes maximum pour réussir l'examen blanc. Laissez-le vide tant qu'il
        n'est pas confirmé : l'examen affiche alors le score sans dire « réussi » ou « échoué ». Un permis « ouvert
        au public » est visible par tous ; sinon, seul votre compte le voit, en aperçu (brouillons compris).
      </p>
      {erreur && <p className="message-erreur message-marge">{erreur}</p>}
      {!lignes && !erreur && <p className="texte-intro centre">Chargement…</p>}
      {lignes?.map((l) => (
        <ReglagePermis key={l.id} ligne={l} />
      ))}
    </>
  )
}

function ReglagePermis({ ligne }: { ligne: LignePermis }) {
  const [seuil, setSeuil] = useState(ligne.fautes_max === null ? '' : String(ligne.fautes_max))
  const [actif, setActif] = useState(ligne.actif)
  const [etat, setEtat] = useState<'repos' | 'envoi' | 'ok'>('repos')
  const [erreur, setErreur] = useState<string | null>(null)
  const [enregistre, setEnregistre] = useState({ fautes_max: ligne.fautes_max, actif: ligne.actif })
  const sansContenu = themesDe(ligne.id).length === 0
  const total = ligne.nb_questions_examen
  const statique = trouverPermis(ligne.id)
  // Le fluvial est ouvert dans le code de l'app : la case n'a pas d'effet sur lui
  const toujoursOuvert = statique.id === ligne.id && statique.actif

  const valeur = seuil.trim()
  const nombre = valeur === '' ? null : Number(valeur)
  const invalide =
    nombre !== null && (!Number.isInteger(nombre) || nombre < 0 || (total !== null && nombre >= total))
  const modifie = nombre !== enregistre.fautes_max || actif !== enregistre.actif

  async function enregistrer() {
    if (invalide) return
    setEtat('envoi')
    setErreur(null)
    const { error } = await sb().from('permis').update({ fautes_max: nombre, actif }).eq('id', ligne.id)
    if (error) {
      setErreur(messageErreur(error))
      setEtat('repos')
      return
    }
    setEnregistre({ fautes_max: nombre, actif })
    await chargerPermisBase(true) // l'app relit les règles tout de suite
    setEtat('ok')
  }

  return (
    <section className="carte-blanche adm-reglage">
      <strong className="carte-titre">{ligne.nom}</strong>
      <p className="texte-aide">
        Examen blanc : {total ?? '?'} questions
        {ligne.secondes_par_question ? `, ${ligne.secondes_par_question} secondes par question` : ''}.
      </p>

      <label className="champ">
        <span className="champ-libelle">Seuil de réussite : fautes maximum (vide = à confirmer)</span>
        <input
          className="champ-saisie adm-champ-court"
          inputMode="numeric"
          value={seuil}
          onChange={(e) => {
            setSeuil(e.target.value)
            setEtat('repos')
          }}
          aria-invalid={invalide}
        />
      </label>
      {invalide && (
        <p className="message-erreur">Saisissez un nombre entier entre 0 et {total !== null ? total - 1 : '…'}.</p>
      )}

      <label className="adm-case">
        <input
          type="checkbox"
          checked={actif}
          disabled={sansContenu || toujoursOuvert}
          onChange={(e) => {
            setActif(e.target.checked)
            setEtat('repos')
          }}
        />
        <span>
          Ouvert au public
          {sansContenu && ' (pas encore de contenu dans l’app)'}
          {toujoursOuvert && ' (toujours ouvert)'}
        </span>
      </label>

      {erreur && <p className="message-erreur">{erreur}</p>}
      {etat === 'ok' && !modifie && <p className="message-info">Réglages enregistrés.</p>}
      <button
        className="bouton bouton-principal bouton-48 adm-bouton-auto"
        onClick={enregistrer}
        disabled={!modifie || invalide || etat === 'envoi'}
      >
        Enregistrer
      </button>
    </section>
  )
}
