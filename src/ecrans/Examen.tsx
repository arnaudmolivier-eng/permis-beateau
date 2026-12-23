import { useEffect, useRef, useState } from 'react'
import { IconeChrono, IconeFermer } from '../composants/Icones'
import { useSession } from '../compte/session'
import { supabase } from '../compte/supabase'
import { modulesDe, nomDuTheme, trouverPermis } from '../donnees/catalogue'
import {
  chargerErreurs,
  chargerQuestions,
  manquesParModule,
  melanger,
  tirerExamen,
  tirerExamenParModule,
  type Lettre,
  type Question,
} from '../moteur/banque'
import { enregistrerExamen, enregistrerReponse, estCorrecte, signalerErreur, type Reponse } from '../moteur/enregistrement'
import { chargerPermis, useApercu } from '../moteur/permis'

// Trois façons d'utiliser cet écran :
//  - examen blanc (#/examen) : 40 questions tirées dans tous les thèmes,
//    correction à la fin, résultat enregistré sur le compte ;
//  - entraînement sur un thème (#/entrainement/feux) : 10 questions,
//    correction immédiate, chaque réponse enregistrée ;
//  - révision des erreurs (#/entrainement/erreurs) : les questions ratées.
// Pour un autre permis que le fluvial, l'adresse contient le permis
// (#/examen/crr, #/entrainement/crr/crr-mayday, #/entrainement/crr/erreurs).
// CRR : 24 questions tirées par module, 22 secondes par question (barre de temps).
export type Mode = { permisId: string } & ({ type: 'examen' } | { type: 'theme'; slug: string } | { type: 'erreurs' })

const QUESTIONS_PAR_SERIE = 10
const QUESTIONS_ERREURS = 20

type Regles = {
  nbQuestions: number
  fautesMax: number | null // null = seuil pas encore fixé : score sans verdict
  secondesParQuestion: number | null // null = pas de limite par question
}

type Chargement =
  | { etat: 'chargement' }
  | { etat: 'erreur'; message: string }
  | { etat: 'vide'; titre: string; texte: string }
  | { etat: 'pret'; questions: Question[]; regles: Regles }

const nomTheme = nomDuTheme

function retour(mode: Mode) {
  return mode.type === 'theme' ? `#/cours/${mode.permisId}/${mode.slug}` : mode.type === 'erreurs' ? '#/progres' : '#/'
}

// Règles d'examen lues dans la table « permis » (40 questions, 5 fautes pour le fluvial ;
// 24 questions, 22 secondes par question et seuil réglé dans l'admin pour le CRR)
async function chargerRegles(permisId: string): Promise<Regles> {
  const p = await chargerPermis(permisId)
  return { nbQuestions: p.nbQuestionsExamen, fautesMax: p.fautesMax, secondesParQuestion: p.secondesParQuestion }
}

// apercu = vrai : l'admin teste un permis pas encore ouvert (brouillons compris)
async function preparer(mode: Mode, connecte: boolean, apercu: boolean): Promise<Chargement> {
  if (!supabase) return { etat: 'erreur', message: "L'app n'est pas reliée à la base de questions." }
  const permisId = mode.permisId
  const regles = await chargerRegles(permisId)
  const modules = modulesDe(permisId)

  if (mode.type === 'examen' && modules) {
    // Examen tiré par module (CRR) : chaque module doit avoir assez de questions
    const banque = await chargerQuestions(permisId, undefined, apercu)
    const manques = manquesParModule(banque, modules).filter((m) => m.manque > 0)
    if (manques.length) {
      return {
        etat: 'vide',
        titre: "L'examen blanc arrive bientôt",
        texte: `Il manque des questions ${apercu ? '' : 'publiées '}: ${manques
          .map((m) => `${m.module.nom} (${m.disponibles} sur ${m.module.questionsExamen})`)
          .join(', ')}.`,
      }
    }
    return { etat: 'pret', questions: tirerExamenParModule(banque, modules), regles }
  }

  if (mode.type === 'examen') {
    const banque = await chargerQuestions(permisId, undefined, apercu)
    if (banque.length < regles.nbQuestions) {
      return {
        etat: 'vide',
        titre: "L'examen blanc arrive bientôt",
        texte: `Il faut ${regles.nbQuestions} questions publiées pour composer un examen complet. La banque en contient ${banque.length} pour l'instant.`,
      }
    }
    return { etat: 'pret', questions: tirerExamen(banque, regles.nbQuestions), regles }
  }

  if (mode.type === 'erreurs') {
    if (!connecte) {
      return { etat: 'vide', titre: 'Connectez-vous', texte: 'Vos erreurs sont enregistrées sur votre compte.' }
    }
    const erreurs = await chargerErreurs(permisId)
    if (!erreurs.length) {
      return { etat: 'vide', titre: 'Aucune erreur à revoir', texte: 'Toutes vos dernières réponses sont justes.' }
    }
    return { etat: 'pret', questions: melanger(erreurs).slice(0, QUESTIONS_ERREURS), regles }
  }

  const banque = await chargerQuestions(permisId, mode.slug, apercu)
  if (!banque.length) {
    return {
      etat: 'vide',
      titre: 'Questions bientôt disponibles',
      texte: "Les questions de ce thème sont en cours de rédaction et de relecture.",
    }
  }
  return { etat: 'pret', questions: melanger(banque).slice(0, QUESTIONS_PAR_SERIE), regles }
}

export function Examen({ mode }: { mode: Mode }) {
  const { session, chargement: chargementSession } = useSession()
  const acces = useApercu(mode.permisId)
  const [chargement, setChargement] = useState<Chargement>({ etat: 'chargement' })
  const [essai, setEssai] = useState(0) // « Recommencer » relance un tirage

  useEffect(() => {
    if (chargementSession || !acces.pret) return
    let actif = true
    setChargement({ etat: 'chargement' })
    if (!acces.accessible) {
      setChargement({
        etat: 'vide',
        titre: `${trouverPermis(mode.permisId).nom} : bientôt disponible`,
        texte: 'Les questions de ce permis sont en cours de rédaction et de relecture.',
      })
      return
    }
    preparer(mode, Boolean(session), acces.apercu)
      .then((r) => actif && setChargement(r))
      .catch(
        () =>
          actif &&
          setChargement({ etat: 'erreur', message: 'Impossible de charger les questions. Vérifiez votre connexion.' }),
      )
    return () => {
      actif = false
    }
    // session?.user.id : on ne recharge pas à chaque renouvellement de la session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chargementSession, session?.user.id, essai, acces.pret, acces.apercu, acces.accessible])

  if (chargement.etat !== 'pret') {
    return (
      <div className="ecran">
        <header className="entete-retour">
          <a href={retour(mode)} className="bouton-carre" aria-label="Retour">
            <IconeFermer />
          </a>
        </header>
        <section className="carte-vide">
          {chargement.etat === 'chargement' && <strong>Préparation des questions…</strong>}
          {chargement.etat === 'erreur' && (
            <>
              <strong>Oups</strong>
              <p>{chargement.message}</p>
              <button className="bouton bouton-secondaire bouton-48" onClick={() => setEssai(essai + 1)}>
                Réessayer
              </button>
            </>
          )}
          {chargement.etat === 'vide' && (
            <>
              <strong>{chargement.titre}</strong>
              <p>{chargement.texte}</p>
              {mode.type === 'erreurs' && !session && (
                <a href="#/compte" className="bouton bouton-principal bouton-48">
                  Me connecter
                </a>
              )}
            </>
          )}
        </section>
      </div>
    )
  }

  return (
    <Serie
      key={essai}
      mode={mode}
      apercu={acces.apercu}
      questions={chargement.questions}
      regles={chargement.regles}
      recommencer={() => setEssai(essai + 1)}
    />
  )
}

function Serie({
  mode,
  apercu,
  questions,
  regles,
  recommencer,
}: {
  mode: Mode
  apercu: boolean
  questions: Question[]
  regles: Regles
  recommencer: () => void
}) {
  const { session } = useSession()
  const examen = mode.type === 'examen'
  const [numero, setNumero] = useState(0)
  const [choix, setChoix] = useState<Lettre | null>(null)
  const [valide, setValide] = useState(false) // entraînement : correction affichée
  const [reponses, setReponses] = useState<Reponse[]>([])
  const [secondes, setSecondes] = useState(0)
  const [termine, setTermine] = useState(false)
  const [erreurEnregistrement, setErreurEnregistrement] = useState(false)

  useEffect(() => {
    if (termine) return
    const minuteur = setInterval(() => setSecondes((s) => s + 1), 1000)
    return () => clearInterval(minuteur)
  }, [termine])

  // Examen chronométré par question (CRR) : quand le temps est écoulé, la réponse
  // sélectionnée est enregistrée telle quelle (aucune = faute) et on passe à la suivante.
  const limite = examen ? regles.secondesParQuestion : null
  const [restant, setRestant] = useState(limite ?? 0) // en secondes, avec décimales
  const expirer = useRef<() => void>(() => {})
  useEffect(() => {
    if (!limite || termine) return
    const fin = Date.now() + limite * 1000
    const minuteur = setInterval(() => {
      const r = Math.max(0, (fin - Date.now()) / 1000)
      setRestant(r)
      if (r <= 0) {
        clearInterval(minuteur)
        expirer.current()
      }
    }, 100)
    return () => clearInterval(minuteur)
  }, [numero, limite, termine])
  useEffect(() => {
    expirer.current = () => avancer([...reponses, { question: questions[numero], donnee: choix }])
  })

  if (termine) {
    return (
      <Resultat
        mode={mode}
        reponses={reponses}
        regles={regles}
        secondes={secondes}
        erreurEntrainement={erreurEnregistrement}
        recommencer={recommencer}
      />
    )
  }

  const q = questions[numero]
  const derniere = numero === questions.length - 1
  const fautes = reponses.filter((r) => !estCorrecte(r)).length

  function avancer(suivantes: Reponse[]) {
    setReponses(suivantes)
    if (derniere) {
      setTermine(true)
      return
    }
    setNumero(numero + 1)
    setChoix(null)
    setValide(false)
    setRestant(limite ?? 0)
  }

  // Examen : on enregistre la réponse et on passe à la suivante, sans correction.
  // Entraînement : on affiche la correction, puis « Question suivante ».
  function valider() {
    if (examen) {
      if (choix === null) return
      avancer([...reponses, { question: q, donnee: choix }])
      return
    }
    if (valide) {
      avancer(reponses)
      return
    }
    if (choix === null) return
    const r = { question: q, donnee: choix }
    setReponses([...reponses, r])
    setValide(true)
    if (session) {
      enregistrerReponse(session, r).catch(() => setErreurEnregistrement(true))
    }
  }

  // Passer : en examen, la question compte comme une faute ; en entraînement, elle n'est pas notée
  function passer() {
    if (examen) avancer([...reponses, { question: q, donnee: null }])
    else avancer(reponses)
  }

  function etatReponse(l: Lettre) {
    if (valide && l === q.bonneReponse) return 'reponse bonne'
    if (valide && l === choix) return 'reponse fausse'
    if (!valide && l === choix) return 'reponse choisie'
    return 'reponse'
  }

  const correct = choix === q.bonneReponse
  const theme = nomTheme(q.themeSlug)

  return (
    <div className="ecran">
      <header className="entete-examen">
        <div className="entete-examen-ligne">
          <a href={retour(mode)} className="bouton-carre" aria-label={examen ? "Quitter l'examen" : "Quitter l'entraînement"}>
            <IconeFermer />
          </a>
          <span className="numero-question">
            Question {numero + 1} / {questions.length}
          </span>
          <Chrono secondes={limite ? Math.ceil(restant) : secondes} />
        </div>
        <div className="piste piste-examen">
          <div className="barre" style={{ width: `${((numero + 1) / questions.length) * 100}%` }} />
        </div>
        {limite && (
          <div
            className={restant <= 5 ? 'piste piste-temps urgent' : 'piste piste-temps'}
            role="timer"
            aria-label={`Temps restant : ${Math.ceil(restant)} secondes`}
          >
            <div className="barre barre-temps" style={{ width: `${(restant / limite) * 100}%` }} />
          </div>
        )}
        <div className="entete-examen-infos">
          <span>{theme && `Thème : ${theme}`}</span>
          {examen ? (
            <span>
              {regles.fautesMax !== null ? (
                <>
                  Fautes autorisées : <strong>{regles.fautesMax}</strong>
                </>
              ) : (
                'Seuil à confirmer'
              )}
            </span>
          ) : (
            <span>
              Fautes : <strong className="fautes">{fautes}</strong>
            </span>
          )}
        </div>
      </header>

      {apercu && numero === 0 && (
        <p className="message-info message-marge apercu-admin">
          <strong>Aperçu administrateur</strong> : les questions en brouillon sont incluses.
        </p>
      )}

      {!session && numero === 0 && (
        <a href="#/compte" className="message-erreur message-marge avertissement-compte">
          Vous n'êtes pas connecté : {examen ? 'ce résultat ne sera pas enregistré' : 'vos réponses ne seront pas enregistrées'}.{' '}
          <span className="lien-souligne">Me connecter</span>
        </a>
      )}

      <section className="carte-question">
        {q.imageUrl && <img className="question-image" src={q.imageUrl} alt="Illustration de la question" />}
        <h1 className="enonce">{q.enonce}</h1>
      </section>

      <section className="reponses" aria-label="Réponses">
        {q.reponses.map((r) => (
          <button
            key={r.lettre}
            className={etatReponse(r.lettre)}
            onClick={() => !valide && setChoix(r.lettre)}
            aria-pressed={choix === r.lettre}
          >
            <span className="lettre">{r.lettre}</span>
            <span className="reponse-texte">{r.texte}</span>
          </button>
        ))}
      </section>

      {valide && (
        <section className={correct ? 'correction correction-bonne' : 'correction correction-fausse'}>
          <strong className="correction-titre">{correct ? 'Bonne réponse' : 'Mauvaise réponse'}</strong>
          {q.explication && <p className="correction-texte">{q.explication}</p>}
        </section>
      )}
      {valide && <Signalement key={q.id} questionId={q.id} />}
      {erreurEnregistrement && (
        <p className="message-erreur message-marge">
          Certaines réponses n'ont pas pu être enregistrées. Vérifiez votre connexion.
        </p>
      )}

      <div className="espace espace-min" />
      <footer className="pied-examen">
        {!valide && (
          <button className="bouton bouton-secondaire bouton-passer" onClick={passer}>
            Passer
          </button>
        )}
        <button
          className="bouton bouton-principal bouton-valider"
          onClick={valider}
          disabled={choix === null && !valide}
        >
          {valide ? (derniere ? 'Voir le résultat' : 'Question suivante') : examen && derniere ? 'Terminer' : 'Valider'}
        </button>
      </footer>
    </div>
  )
}

function Chrono({ secondes }: { secondes: number }) {
  const mm = String(Math.floor(secondes / 60)).padStart(2, '0')
  const ss = String(secondes % 60).padStart(2, '0')
  return (
    <span className="chrono">
      <IconeChrono taille={16} aiguille={false} />
      {mm}:{ss}
    </span>
  )
}

type EtatEnregistrement = 'en-cours' | 'ok' | 'erreur' | 'hors-compte' | 'sans-seuil'

function Resultat({
  mode,
  reponses,
  regles,
  secondes,
  erreurEntrainement,
  recommencer,
}: {
  mode: Mode
  reponses: Reponse[]
  regles: Regles
  secondes: number
  erreurEntrainement: boolean
  recommencer: () => void
}) {
  const { session } = useSession()
  const examen = mode.type === 'examen'
  const bonnes = reponses.filter(estCorrecte).length
  const fautes = reponses.length - bonnes
  // Sans seuil fixé (CRR en attente de l'ANFR) : score affiché, sans verdict ni enregistrement
  const seuil = regles.fautesMax
  const avecVerdict = examen && seuil !== null
  const reussi = seuil !== null && fautes <= seuil
  const erreurs = reponses.filter((r) => !estCorrecte(r))
  const [enregistrement, setEnregistrement] = useState<EtatEnregistrement>(
    examen && seuil === null ? 'sans-seuil' : examen ? (session ? 'en-cours' : 'hors-compte') : session ? 'ok' : 'hors-compte',
  )
  const dejaFait = useRef(false)

  function enregistrer() {
    if (!session || seuil === null) return
    setEnregistrement('en-cours')
    enregistrerExamen(session, mode.permisId, reponses, seuil)
      .then(() => setEnregistrement('ok'))
      .catch(() => setEnregistrement('erreur'))
  }

  // L'examen blanc est enregistré une seule fois, dès l'affichage du résultat
  useEffect(() => {
    if (!examen || dejaFait.current) return
    dejaFait.current = true
    enregistrer()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const minutes = Math.floor(secondes / 60)

  return (
    <div className="ecran">
      <header className="entete-retour">
        <a href={retour(mode)} className="bouton-carre" aria-label="Fermer">
          <IconeFermer />
        </a>
        <span className="sous-titre-petit">
          {examen ? 'Examen blanc' : mode.type === 'erreurs' ? 'Révision des erreurs' : nomTheme(mode.slug)}
        </span>
      </header>

      <section className="fiche-intro">
        <h1 className="titre-ecran">
          {avecVerdict ? (reussi ? 'Examen réussi' : 'Examen non réussi') : examen ? 'Examen terminé' : 'Série terminée'}
        </h1>
      </section>

      <section className={avecVerdict ? (reussi ? 'carte-score reussi' : 'carte-score') : 'carte-score neutre'}>
        <span className="carte-score-valeur">
          {bonnes} / {reponses.length || 0}
        </span>
        <span className="carte-score-libelle">
          {reponses.length === 0
            ? 'Aucune question notée'
            : `${fautes} faute${fautes > 1 ? 's' : ''}${avecVerdict ? ` (${seuil} maximum)` : ''} · ${minutes} min ${secondes % 60} s`}
        </span>
      </section>

      <div className="message-marge">
        {enregistrement === 'en-cours' && <p className="message-info">Enregistrement du résultat…</p>}
        {enregistrement === 'sans-seuil' && (
          <p className="message-info">
            Le seuil de réussite de cet examen n'est pas encore fixé : ce résultat n'est pas enregistré dans votre
            progression.
          </p>
        )}
        {erreurEntrainement && (
          <p className="message-erreur">Certaines réponses n'ont pas pu être enregistrées. Vérifiez votre connexion.</p>
        )}
        {enregistrement === 'ok' && session && !erreurEntrainement && (
          <p className="message-info">
            {examen ? 'Résultat enregistré sur votre compte.' : 'Vos réponses sont enregistrées sur votre compte.'}
          </p>
        )}
        {enregistrement === 'erreur' && (
          <p className="message-erreur">
            L'enregistrement a échoué.{' '}
            <button className="lien-bouton" onClick={enregistrer}>
              Réessayer
            </button>
          </p>
        )}
        {enregistrement === 'hors-compte' && (
          <a href="#/compte" className="message-erreur avertissement-compte">
            Vous n'étiez pas connecté : ce résultat n'a pas été enregistré.{' '}
            <span className="lien-souligne">Me connecter</span> pour suivre votre progression.
          </a>
        )}
      </div>

      <section className="actions">
        <button className="bouton bouton-principal" onClick={recommencer}>
          {examen ? 'Nouvel examen blanc' : 'Nouvelle série'}
        </button>
        <a href="#/progres" className="bouton bouton-secondaire">
          Voir ma progression
        </a>
      </section>

      {examen && erreurs.length > 0 && (
        <section className="liste-corrections">
          <h2 className="section-titre">Correction de vos erreurs</h2>
          {erreurs.map((r) => (
            <Correction key={r.question.id} reponse={r} />
          ))}
        </section>
      )}

      <div className="espace espace-min" />
    </div>
  )
}

function Correction({ reponse }: { reponse: Reponse }) {
  const q = reponse.question
  const texte = (l: Lettre | null) => q.reponses.find((r) => r.lettre === l)?.texte
  return (
    <article className="carte-blanche correction-examen">
      <span className="legende-petite">{nomTheme(q.themeSlug)}</span>
      <p className="correction-enonce">{q.enonce}</p>
      <p className="correction-ligne fausse">
        Votre réponse : {reponse.donnee ? `${reponse.donnee}. ${texte(reponse.donnee)}` : 'question passée'}
      </p>
      <p className="correction-ligne bonne">
        Bonne réponse : {q.bonneReponse}. {texte(q.bonneReponse)}
      </p>
      {q.explication && <p className="correction-texte">{q.explication}</p>}
      <Signalement questionId={q.id} />
    </article>
  )
}

// « Signaler une erreur » : visible par l'administrateur (table signalements)
function Signalement({ questionId }: { questionId: string }) {
  const { session } = useSession()
  const [ouvert, setOuvert] = useState(false)
  const [message, setMessage] = useState('')
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'envoye' | 'erreur'>('saisie')

  if (etat === 'envoye') return <p className="signalement message-info">Merci, votre signalement a été transmis.</p>

  if (!ouvert) {
    return (
      <div className="signalement">
        <button className="lien-bouton" onClick={() => setOuvert(true)}>
          Signaler une erreur
        </button>
      </div>
    )
  }

  if (!session) {
    return (
      <a href="#/compte" className="signalement message-info">
        <span className="lien-souligne">Connectez-vous</span> pour signaler une erreur.
      </a>
    )
  }

  async function envoyer() {
    if (!message.trim()) return
    setEtat('envoi')
    try {
      await signalerErreur(questionId, message.trim())
      setEtat('envoye')
    } catch {
      setEtat('erreur')
    }
  }

  return (
    <div className="signalement">
      <label className="champ">
        <span className="champ-libelle">Qu'est-ce qui ne va pas ?</span>
        <textarea
          className="champ-saisie champ-zone"
          value={message}
          maxLength={2000}
          rows={3}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      {etat === 'erreur' && <p className="message-erreur">L'envoi a échoué. Réessayez.</p>}
      <button
        className="bouton bouton-secondaire bouton-48"
        onClick={envoyer}
        disabled={!message.trim() || etat === 'envoi'}
      >
        Envoyer le signalement
      </button>
    </div>
  )
}
