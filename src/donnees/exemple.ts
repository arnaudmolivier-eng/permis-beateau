// Données d'exemple (fictives) pour afficher les écrans.
// À l'étape 3, elles seront remplacées par la base Supabase.

export type Permis = {
  id: string
  nom: string
  nbQuestionsExamen: number
  fautesMax: number
  actif: boolean
  option: string // libellé affiché dans l'onglet Cours
  description: string
}

export type Theme = {
  id: string
  code: string
  nom: string
  maitrise: number // en %
}

export type Signal = { code: string; signification: string; detail: string }

export type Fiche = {
  themeId: string
  intro: string
  signaux: Signal[]
  astuce: string
}

export type Question = {
  id: string
  themeId: string
  enonce: string
  illustration?: string
  reponses: [string, string, string, string]
  bonneReponse: 0 | 1 | 2 | 3
  explication: string
}

// Règles d'examen paramétrables par permis (pas codées en dur dans les écrans)
export const permis: Permis[] = [
  {
    id: 'fluvial',
    nom: 'Fluvial',
    nbQuestionsExamen: 40,
    fautesMax: 5,
    actif: true,
    option: 'Option fluviale',
    description: 'Rivières, canaux et lacs : eaux intérieures',
  },
  {
    id: 'cotier',
    nom: 'Côtier',
    nbQuestionsExamen: 40,
    fautesMax: 5,
    actif: false,
    option: 'Option côtière',
    description: 'En mer, jusqu’à 6 milles d’un abri',
  },
  {
    id: 'crr',
    nom: 'CRR',
    nbQuestionsExamen: 0,
    fautesMax: 0,
    actif: false,
    option: 'CRR',
    description: 'Certificat restreint de radiotéléphoniste',
  },
]

export const permisActif = permis[0]

export const themes: Theme[] = [
  { id: 'signalisation', code: 'Si', nom: 'Signalisation & panneaux', maitrise: 0 },
  { id: 'feux', code: 'Fe', nom: 'Feux des bateaux', maitrise: 0 },
  { id: 'signaux-sonores', code: 'So', nom: 'Signaux sonores', maitrise: 0 },
  { id: 'regles-de-route', code: 'Rr', nom: 'Règles de route', maitrise: 0 },
  { id: 'ecluses', code: 'Éc', nom: 'Écluses & ouvrages', maitrise: 0 },
  { id: 'securite', code: 'Sé', nom: 'Sécurité à bord', maitrise: 0 },
]

// Progression d'un nouvel utilisateur : tout à zéro.
// Les vrais chiffres viendront des réponses enregistrées (étape 5).
export const progressionGlobale = 0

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

export const questionsExemple: Question[] = [
  {
    id: 'q1',
    themeId: 'signaux-sonores',
    enonce: 'Un bateau devant vous émet trois sons brefs. Que signifie ce signal ?',
    illustration: '• • •',
    reponses: [
      'Je viens sur tribord',
      'Je viens sur bâbord',
      'Je bats en arrière',
      'Je suis incapable de manœuvrer',
    ],
    bonneReponse: 2,
    explication:
      'Trois sons brefs signifient « Je bats en arrière » : le bateau recule. Un son = tribord, deux sons = bâbord.',
  },
  {
    id: 'q2',
    themeId: 'signaux-sonores',
    enonce: 'Un bateau émet un son bref. Que signifie ce signal ?',
    illustration: '•',
    reponses: [
      'Je viens sur bâbord',
      'Je viens sur tribord',
      'Attention',
      'Je bats en arrière',
    ],
    bonneReponse: 1,
    explication: 'Un son bref signifie « Je viens sur tribord » : le bateau tourne vers la droite.',
  },
  {
    id: 'q3',
    themeId: 'signaux-sonores',
    enonce: 'Un bateau émet deux sons brefs. Que signifie ce signal ?',
    illustration: '• •',
    reponses: [
      'Je suis incapable de manœuvrer',
      'Attention',
      'Je viens sur tribord',
      'Je viens sur bâbord',
    ],
    bonneReponse: 3,
    explication: 'Deux sons brefs signifient « Je viens sur bâbord » : le bateau tourne vers la gauche.',
  },
]

export const derniersExamens: number[] = []

export const statistiques = { examensPasses: 0, examensReussis: 0, questionsVues: 0 }
