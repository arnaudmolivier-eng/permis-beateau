// Catalogue affiché dans l'app (noms des permis et des thèmes, fiche d'exemple).
// Les questions, examens et la progression viennent de Supabase (src/moteur/).

export type Permis = {
  id: string
  nom: string
  nbQuestionsExamen: number
  fautesMax: number | null // null = seuil pas encore confirmé (réglable dans l'admin)
  secondesParQuestion: number | null // null = pas de limite par question
  actif: boolean
  option: string // libellé affiché dans l'onglet Cours
  description: string
}

export type Theme = {
  id: string // slug, ex. 'feux'
  code: string
  nom: string
}

export type Signal = { code: string; signification: string; detail: string }

export type Fiche = {
  themeId: string
  intro: string
  signaux: Signal[]
  astuce: string
}

// Règles d'examen paramétrables par permis (pas codées en dur dans les écrans)
export const permis: Permis[] = [
  {
    id: 'fluvial',
    nom: 'Fluvial',
    nbQuestionsExamen: 40,
    fautesMax: 5,
    secondesParQuestion: null,
    actif: true,
    option: 'Option fluviale',
    description: 'Rivières, canaux et lacs : eaux intérieures',
  },
  {
    id: 'cotier',
    nom: 'Côtier',
    nbQuestionsExamen: 40,
    fautesMax: 5,
    secondesParQuestion: null,
    actif: false,
    option: 'Option côtière',
    description: 'En mer, jusqu’à 6 milles d’un abri',
  },
  {
    id: 'crr',
    nom: 'CRR',
    nbQuestionsExamen: 24, // 6 + 8 + 10 questions, tirées par module (voir donnees/crr.ts)
    fautesMax: null, // seuil non publié dans le manuel : réglé dans l'admin
    secondesParQuestion: 22,
    actif: false, // ouvert au public depuis l'admin (Réglages)
    option: 'CRR',
    description: 'Certificat restreint de radiotéléphoniste',
  },
]

export const permisActif = permis[0]

export const themes: Theme[] = [
  { id: 'signalisation', code: 'Si', nom: 'Signalisation & panneaux' },
  { id: 'feux', code: 'Fe', nom: 'Feux des bateaux' },
  { id: 'signaux-sonores', code: 'So', nom: 'Signaux sonores' },
  { id: 'regles-de-route', code: 'Rr', nom: 'Règles de route' },
  { id: 'ecluses', code: 'Éc', nom: 'Écluses & ouvrages' },
  { id: 'securite', code: 'Sé', nom: 'Sécurité à bord' },
]

export const fiches: Fiche[] = [
  {
    themeId: 'signaux-sonores',
    intro:
      'Les bateaux signalent leurs manœuvres par des sons. Un son bref dure environ 1 seconde, un son prolongé environ 4 secondes.',
    signaux: [
      { code: '—', signification: 'Attention', detail: '1 son prolongé' },
      { code: '•', signification: 'Je viens sur tribord', detail: '1 son bref' },
      { code: '••', signification: 'Je viens sur bâbord', detail: '2 sons brefs' },
      { code: '•••', signification: 'Je bats en arrière', detail: '3 sons brefs' },
      { code: '••••', signification: 'Je suis incapable de manœuvrer', detail: '4 sons brefs' },
      { code: '•••••', signification: 'Danger d’abordage', detail: 'Série de sons très brefs' },
    ],
    astuce:
      'Un son bref : on vient à droite (tribord), comme on serre à droite sur la route. Deux sons brefs : à gauche (bâbord).',
  },
]
