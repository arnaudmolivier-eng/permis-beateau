import { useEffect, useState, type ReactNode } from 'react'
import { IconeRetour } from '../composants/Icones'
import { Logo } from '../composants/Logo'
import { useSession } from '../compte/session'
import { supabase } from '../compte/supabase'
import { chargerSignalements, chargerThemes, messageErreur, useEstAdmin, type ThemeAdmin } from './donnees'
import { FormulaireFiche, ListeFiches } from './Fiches'
import { ImportCsv } from './Import'
import { FormulaireQuestion, ListeQuestions } from './Questions'
import { Reglages } from './Reglages'
import { Signalements } from './Signalements'

// Page d'administration (#/admin), réservée aux comptes de la table « admins ».
// chemin = la suite de l'adresse après #/admin (ex. ['questions', 'nouvelle'])
export function Admin({ chemin }: { chemin: string[] }) {
  const { session, chargement } = useSession()
  const admin = useEstAdmin()

  let contenu
  if (!supabase) contenu = <Message titre="Supabase n'est pas branché sur cette version de l'app." />
  else if (chargement || (session && admin === 'inconnu')) contenu = <p className="texte-intro centre">Chargement…</p>
  else if (!session)
    contenu = (
      <Message titre="Connectez-vous avec votre compte administrateur.">
        <a href="#/compte" className="bouton bouton-principal">
          Se connecter
        </a>
      </Message>
    )
  else if (!admin)
    contenu = (
      <Message titre="Ce compte n'est pas administrateur.">
        <p className="texte-aide">
          Connecté avec <strong>{session.user.email}</strong>. Pour l'ajouter à la liste des administrateurs, lancez
          dans Supabase (SQL Editor) la requête du guide supabase/LISEZMOI.md, partie 4.
        </p>
      </Message>
    )
  else return <Espace chemin={chemin} />

  return (
    <div className="ecran ecran-admin">
      <EnteteAdmin />
      {contenu}
    </div>
  )
}

function EnteteAdmin() {
  return (
    <header className="adm-entete">
      <a href="#/" className="bouton-carre" aria-label="Retour à l'app">
        <IconeRetour />
      </a>
      <div className="marque">
        <Logo />
        <span className="marque-nom">BALISA</span>
      </div>
      <span className="adm-entete-titre">Administration</span>
    </header>
  )
}

function Message({ titre, children }: { titre: string; children?: ReactNode }) {
  return (
    <section className="carte-blanche">
      <strong className="carte-titre">{titre}</strong>
      {children}
    </section>
  )
}

const ONGLETS = [
  { id: 'questions', libelle: 'Questions' },
  { id: 'fiches', libelle: 'Fiches de cours' },
  { id: 'signalements', libelle: 'Signalements' },
  { id: 'import', libelle: 'Import CSV' },
  { id: 'reglages', libelle: 'Réglages' },
] as const

function Espace({ chemin }: { chemin: string[] }) {
  const [themes, setThemes] = useState<ThemeAdmin[] | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [aTraiter, setATraiter] = useState(0)
  const onglet = chemin[0] || 'questions'
  const adresse = chemin.join('/')

  useEffect(() => {
    chargerThemes()
      .then(setThemes)
      .catch((e) => setErreur(messageErreur(e)))
  }, [])

  // Nombre de signalements à traiter, rafraîchi à chaque changement d'écran
  useEffect(() => {
    let actif = true
    chargerSignalements()
      .then((s) => actif && setATraiter(s.filter((x) => !x.traite).length))
      .catch(() => {})
    return () => {
      actif = false
    }
  }, [adresse])

  let ecran
  if (erreur) ecran = <p className="message-erreur message-marge">{erreur}</p>
  else if (!themes) ecran = <p className="texte-intro centre">Chargement…</p>
  else if (onglet === 'questions' && chemin[1])
    ecran = <FormulaireQuestion key={chemin[1]} themes={themes} id={chemin[1] === 'nouvelle' ? undefined : chemin[1]} />
  else if (onglet === 'fiches' && chemin[1] === 'nouvelle')
    ecran = <FormulaireFiche key={chemin.join('/')} themes={themes} themeInitial={chemin[2]} />
  else if (onglet === 'fiches' && chemin[1]) ecran = <FormulaireFiche key={chemin[1]} themes={themes} id={chemin[1]} />
  else if (onglet === 'fiches') ecran = <ListeFiches themes={themes} />
  else if (onglet === 'signalements') ecran = <Signalements themes={themes} />
  else if (onglet === 'import') ecran = <ImportCsv themes={themes} />
  else if (onglet === 'reglages') ecran = <Reglages />
  else ecran = <ListeQuestions themes={themes} />

  return (
    <div className="ecran ecran-admin">
      <EnteteAdmin />
      <nav className="adm-onglets" aria-label="Rubriques de l'administration">
        {ONGLETS.map((o) => (
          <a
            key={o.id}
            href={`#/admin/${o.id}`}
            className={o.id === onglet ? 'adm-onglet actif' : 'adm-onglet'}
            aria-current={o.id === onglet ? 'page' : undefined}
          >
            {o.libelle}
            {o.id === 'signalements' && aTraiter > 0 && <span className="adm-compteur">{aTraiter}</span>}
          </a>
        ))}
      </nav>
      {ecran}
      <div className="espace espace-min" />
    </div>
  )
}
