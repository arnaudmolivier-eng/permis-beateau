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
  // Tant que Balisa n'est pas ouvert, tous les boutons d'appel mènent à la liste d'attente
  listeAttente: '/offres/#liste-attente',
}

// Société qui édite Balisa. Obligatoire pour collecter des adresses email : tant qu'un de ces
// champs est vide, le formulaire de la liste d'attente n'apparaît pas sur balisa.app
// (il reste visible dans les versions de test).
export const EDITEUR = {
  nom: '', // ex. « Nom de la société, SASU »
  adresse: '', // adresse du siège
  contact: '', // email public, pour les demandes de désinscription
}
export const EDITEUR_COMPLET = Object.values(EDITEUR).every((v) => v !== '')

export type PermisSite = {
  id: string
  nom: string
  sousTitre: string
  resume: string
  page: string
  disponible: boolean
}

export const PERMIS: PermisSite[] = [
  {
    id: 'fluvial',
    nom: 'Permis fluvial',
    sousTitre: 'Eaux intérieures',
    resume: 'Option eaux intérieures, pour naviguer sur les rivières, les canaux et les lacs.',
    page: '/permis-bateau-fluvial/',
    disponible: false,
  },
  {
    id: 'crr',
    nom: 'CRR',
    sousTitre: 'Radio VHF',
    resume: 'Certificat restreint de radiotéléphoniste, pour utiliser une radio VHF à bord.',
    page: '/crr/',
    disponible: false,
  },
  {
    id: 'cotier',
    nom: 'Permis côtier',
    sousTitre: "En mer jusqu'à 6 milles d'un abri",
    resume: "Option côtière, pour naviguer en mer jusqu'à 6 milles d'un abri.",
    page: '/permis-bateau-cotier/',
    disponible: false,
  },
]

// Les trois offres, dans l'ordre d'affichage. Prix, durées et conditions de la garantie
// restent à fixer : ne rien chiffrer ici avant cette décision.
export type Pack = {
  id: 'essentiel' | 'duo' | 'integral' // mêmes valeurs que la colonne « pack » dans Supabase
  nom: string
  examens: string
  pourQui: string
  points: string[]
  conseille?: boolean
}

export const PACKS: Pack[] = [
  {
    id: 'essentiel',
    nom: 'Essentiel',
    examens: '1 examen au choix',
    pourQui: 'Pour préparer un seul examen, à une date déjà proche.',
    points: ['Fluvial, côtier ou CRR', "Durée d'accès courte", 'Passage au pack supérieur en payant la différence'],
  },
  {
    id: 'duo',
    nom: 'Duo',
    examens: '2 examens au choix',
    pourQui: 'Pour réunir les deux permis, ou ajouter la radio VHF à votre permis.',
    points: [
      'Deux examens parmi le fluvial, le côtier et le CRR',
      "Durée d'accès plus longue",
      'Moins cher que deux packs Essentiel',
      'Passage au pack Intégral en payant la différence',
    ],
    conseille: true,
  },
  {
    id: 'integral',
    nom: 'Intégral',
    examens: 'Les 3 examens',
    pourQui: 'Pour préparer le fluvial, le côtier et le CRR à votre rythme.',
    points: [
      'Fluvial, côtier et CRR',
      "Durée d'accès la plus longue",
      "Garantie « réussi ou prolongé » : votre accès est prolongé gratuitement en cas d'échec à l'examen",
    ],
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
    question: 'Quand Balisa sera-t-il ouvert ?',
    reponse:
      "Balisa ouvrira lorsque la préparation au permis fluvial, au permis côtier et au CRR sera complète. Inscrivez-vous à la liste d'attente pour être prévenu par email.",
  },
  {
    question: 'Quelles seront les offres ?',
    reponse:
      "Trois packs : Essentiel pour un examen, Duo pour deux examens et Intégral pour les trois. L'accès à Balisa sera payant et demandera la création d'un compte. Les tarifs seront communiqués à l'ouverture.",
  },
  {
    question: 'Balisa remplace-t-il un bateau-école ?',
    reponse:
      "Non. Balisa vous aide à préparer l'épreuve théorique. L'inscription à l'examen et la formation pratique passent par un établissement de formation agréé.",
  },
  {
    question: 'Les packs seront-ils des abonnements ?',
    reponse: 'Non. Chaque pack sera un paiement unique, sans renouvellement automatique.',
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
