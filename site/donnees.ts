// Informations partagées par toutes les pages du site vitrine.
// Modifier ici change le texte partout (en-tête, pied de page, pages permis, données schema.org).

export const SITE = {
  nom: 'Balisa',
  signature: 'Balisa — Prépa permis bateau',
  adresse: 'https://balisa.app',
  description:
    "Balisa est une application indépendante pour préparer l'examen théorique du permis bateau : fiches de cours, entraînement par thème et examens blancs, sur téléphone.",
  // Liens vers l'application
  app: '/app/',
  connexion: '/app/#/compte',
}

export type PermisSite = {
  id: string
  nom: string
  sousTitre: string
  page: string
  disponible: boolean
}

export const PERMIS: PermisSite[] = [
  {
    id: 'fluvial',
    nom: 'Permis fluvial',
    sousTitre: 'Eaux intérieures',
    page: '/permis-bateau-fluvial/',
    disponible: true,
  },
  { id: 'crr', nom: 'CRR', sousTitre: 'Radio VHF', page: '/crr/', disponible: false },
  {
    id: 'cotier',
    nom: 'Permis côtier',
    sousTitre: "En mer jusqu'à 6 milles d'un abri",
    page: '/permis-bateau-cotier/',
    disponible: false,
  },
]

// Questions fréquentes : affichées sur /faq/ (et les 5 premières sur l'accueil)
export const FAQ: { question: string; reponse: string }[] = [
  {
    question: "Combien de questions à l'examen théorique du permis fluvial ?",
    reponse:
      "40 questions à choix multiple. L'épreuve est réussie avec 5 fautes au maximum. Les examens blancs de Balisa reprennent ce format.",
  },
  {
    question: 'Faut-il créer un compte pour commencer ?',
    reponse:
      'Non. Vous pouvez commencer tout de suite. Le compte sert à sauvegarder vos progrès sur plusieurs appareils et, bientôt, à acheter le Pass.',
  },
  {
    question: 'Balisa remplace-t-il un bateau-école ?',
    reponse:
      "Non. Balisa vous aide à préparer l'épreuve théorique. L'inscription à l'examen et la formation pratique passent par un établissement de formation agréé.",
  },
  {
    question: 'Le Pass sera-t-il un abonnement ?',
    reponse: "Non, ce sera un paiement unique, sans renouvellement automatique.",
  },
  {
    question: 'Balisa est-il un service officiel ?',
    reponse: "Non. Balisa est une application indépendante, sans lien avec l'administration.",
  },
  {
    question: 'Comment se connecter sans mot de passe ?',
    reponse:
      'Vous saisissez votre adresse email et vous recevez un email avec un lien de connexion et un code. Un clic sur le lien ou la saisie du code suffit.',
  },
  {
    question: "Faut-il installer l'application ?",
    reponse:
      "Non, elle s'ouvre dans le navigateur. Vous pouvez aussi l'ajouter à l'écran d'accueil de votre téléphone pour l'ouvrir comme une application.",
  },
  {
    question: 'D’où viennent les questions ?',
    reponse:
      'Elles sont rédigées pour Balisa et chacune indique sa source réglementaire. Elles ne sont pas copiées de manuels ou d’autres applications.',
  },
]

// Données structurées de la marque (schema.org), reprises sur l'accueil
export const ORGANISATION = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE.adresse}/#organisation`,
  name: SITE.nom,
  url: `${SITE.adresse}/`,
  logo: `${SITE.adresse}/favicon.svg`,
  description: SITE.description,
}
