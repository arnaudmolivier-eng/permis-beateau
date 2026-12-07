import { useEffect, useState, type FormEvent } from 'react'
import { BarreNavigation } from '../composants/BarreNavigation'
import { IconeCompte, IconeEmail, IconeRetour } from '../composants/Icones'
import { oublierErreurLien, useSession } from '../compte/session'
import { adresseDeRetour, supabase } from '../compte/supabase'

// Traduit les erreurs de Supabase en phrases compréhensibles
function messageErreur(erreur: { message?: string; status?: number; code?: string }) {
  const texte = (erreur.message ?? '').toLowerCase()
  if (erreur.status === 429 || texte.includes('rate limit') || texte.includes('security purposes'))
    return 'Trop de demandes en peu de temps. Patiente quelques minutes avant de redemander un lien.'
  if (texte.includes('expired') || texte.includes('invalid') || erreur.code === 'otp_expired')
    return "Ce code n'est pas valable ou a expiré. Vérifie-le ou demande un nouveau lien."
  if (texte.includes('email') && texte.includes('valid')) return "Cette adresse email n'est pas valide."
  if (texte.includes('fetch') || texte.includes('network'))
    return 'Pas de connexion internet. Réessaie quand le réseau revient.'
  return "Une erreur s'est produite. Réessaie dans un instant."
}

const DELAI_RENVOI = 60 // secondes avant de pouvoir redemander un lien

export function Compte() {
  const { chargement, session, erreurLien } = useSession()
  const [email, setEmail] = useState('')
  const [etape, setEtape] = useState<'email' | 'envoye'>('email')
  const [code, setCode] = useState('')
  const [saisieCode, setSaisieCode] = useState(false)
  const [enCours, setEnCours] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [attente, setAttente] = useState(0)

  useEffect(() => {
    if (attente <= 0) return
    const minuteur = setTimeout(() => setAttente((s) => s - 1), 1000)
    return () => clearTimeout(minuteur)
  }, [attente])

  async function envoyerLien(e?: FormEvent) {
    e?.preventDefault()
    if (!supabase || enCours) return
    setEnCours(true)
    setErreur(null)
    oublierErreurLien()
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: adresseDeRetour(), shouldCreateUser: true },
    })
    setEnCours(false)
    if (error) return setErreur(messageErreur(error))
    setEtape('envoye')
    setCode('')
    setSaisieCode(false)
    setAttente(DELAI_RENVOI)
  }

  async function validerCode(e: FormEvent) {
    e.preventDefault()
    if (!supabase || enCours) return
    setEnCours(true)
    setErreur(null)
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' })
    setEnCours(false)
    if (error) setErreur(messageErreur(error))
    // en cas de succès, la session change et l'écran « connecté » s'affiche tout seul
  }

  async function seDeconnecter() {
    if (!supabase) return
    setEnCours(true)
    await supabase.auth.signOut()
    setEnCours(false)
    setEtape('email')
    setCode('')
  }

  let contenu
  if (!supabase) {
    contenu = (
      <section className="carte-vide">
        <IconeCompte taille={32} />
        <strong>La connexion arrive bientôt</strong>
        <p>Les comptes ne sont pas encore branchés sur cette version de l'app.</p>
      </section>
    )
  } else if (chargement) {
    contenu = <p className="texte-intro centre">Chargement…</p>
  } else if (session) {
    contenu = (
      <section className="carte-blanche">
        <div className="compte-ligne">
          <div className="pastille-code">
            <IconeCompte taille={20} />
          </div>
          <div className="compte-identite">
            <span className="sous-titre-petit">Connecté avec</span>
            <strong className="compte-email">{session.user.email}</strong>
          </div>
        </div>
        <p className="texte-aide">
          Ta progression (thèmes révisés, et bientôt tes examens) est enregistrée sur ton compte : tu la
          retrouves sur n'importe quel appareil.
        </p>
        <button className="bouton bouton-secondaire" onClick={seDeconnecter} disabled={enCours}>
          Se déconnecter
        </button>
      </section>
    )
  } else if (etape === 'email') {
    contenu = (
      <form className="carte-blanche" onSubmit={envoyerLien}>
        <p className="texte-aide">
          Pas de mot de passe : saisis ton adresse email, tu reçois un lien pour te connecter. Ton compte est créé
          automatiquement la première fois.
        </p>
        {erreurLien && <p className="message-erreur">{erreurLien}</p>}
        <label className="champ">
          <span className="champ-libelle">Adresse email</span>
          <input
            className="champ-saisie"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="prenom@exemple.fr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {erreur && <p className="message-erreur">{erreur}</p>}
        <button className="bouton bouton-principal" type="submit" disabled={enCours || !email.trim()}>
          {enCours ? 'Envoi…' : 'Recevoir mon lien de connexion'}
        </button>
      </form>
    )
  } else {
    contenu = (
      <form className="carte-blanche" onSubmit={validerCode}>
        <div className="envoye-entete">
          <div className="pastille-ronde">
            <IconeEmail taille={26} />
          </div>
          <strong className="carte-titre">Regarde ta boîte mail</strong>
          <p className="texte-aide centre">
            Un email vient d'être envoyé à <strong>{email.trim()}</strong>. Ouvre-le et clique sur le lien
            qu'il contient : tu reviens ici, connecté.
          </p>
          <p className="texte-aide centre">
            Ouvre le lien sur cet appareil et dans ce même navigateur, sinon la connexion ne se fait pas.
          </p>
        </div>
        {saisieCode ? (
          <>
            <label className="champ">
              <span className="champ-libelle">Code reçu par email</span>
              <input
                className="champ-saisie champ-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6,10}"
                maxLength={10}
                placeholder="123456"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              />
            </label>
            {erreur && <p className="message-erreur">{erreur}</p>}
            <button className="bouton bouton-principal" type="submit" disabled={enCours || code.length < 6}>
              {enCours ? 'Vérification…' : 'Valider le code'}
            </button>
          </>
        ) : (
          <>
            {erreur && <p className="message-erreur">{erreur}</p>}
            <button type="button" className="lien-bouton" onClick={() => setSaisieCode(true)}>
              Mon email contient un code à chiffres
            </button>
          </>
        )}
        <p className="texte-aide centre">Pense à regarder dans les spams.</p>
        <div className="liens-compte">
          <button type="button" className="lien-bouton" onClick={() => setEtape('email')}>
            Changer d'adresse
          </button>
          <button type="button" className="lien-bouton" onClick={() => envoyerLien()} disabled={attente > 0 || enCours}>
            {attente > 0 ? `Renvoyer (${attente} s)` : "Renvoyer l'email"}
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className="ecran">
      <header className="entete-retour">
        <a href="#/" className="bouton-carre" aria-label="Retour à l'accueil">
          <IconeRetour />
        </a>
      </header>
      <section className="fiche-intro">
        <h1 className="titre-ecran">{session ? 'Mon compte' : 'Se connecter'}</h1>
      </section>
      {contenu}
      <div className="espace" />
      <BarreNavigation />
    </div>
  )
}
