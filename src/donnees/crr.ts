import type { Module } from './catalogue'

// Catalogue du CRR (certificat restreint de radiotéléphoniste) : 3 modules
// d'examen et 1 module Bonus, 20 thèmes (un par fiche de cours).
// Source : contenu/crr/arborescence_cours_crr.json. Les mêmes modules et thèmes
// sont créés dans Supabase par supabase/migrations/20261214000000_crr.sql :
// garder les deux listes identiques (slugs et nombre de questions d'examen).
export const modulesCrr: Module[] = [
  {
    id: 'crr-generalites',
    nom: 'Généralités du service mobile maritime',
    questionsExamen: 6,
    horsExamen: false,
    themes: [
      { id: 'crr-reglementation', code: 'Rg', nom: 'Cadre réglementaire' },
      { id: 'crr-licence-equipements', code: 'Li', nom: 'Licence, MMSI et équipements' },
      { id: 'crr-service-mobile', code: 'Sm', nom: 'Service mobile maritime et CROSS' },
      { id: 'crr-frequences-energie', code: 'On', nom: 'Ondes, voies VHF et batteries' },
      { id: 'crr-smdsm-sar', code: 'Sd', nom: 'SMDSM, zones et sauvetage' },
      { id: 'crr-alphabet', code: 'Al', nom: 'Alphabet phonétique' },
    ],
  },
  {
    id: 'crr-vhf',
    nom: 'Radiotéléphonie VHF',
    questionsExamen: 8,
    horsExamen: false,
    themes: [
      { id: 'crr-vhf-commandes', code: 'Co', nom: 'Commandes de la VHF' },
      { id: 'crr-vhf-portative-antenne', code: 'Po', nom: 'VHF portative et antenne' },
      { id: 'crr-priorites', code: 'Pr', nom: 'Choisir le bon message' },
      { id: 'crr-mayday', code: 'Ma', nom: 'Détresse en phonie : MAYDAY' },
      { id: 'crr-panpan-securite', code: 'Ur', nom: 'Urgence et sécurité' },
      { id: 'crr-routine-meteo', code: 'Ro', nom: 'Routine, météo et correspondance' },
    ],
  },
  {
    id: 'crr-asn-smdsm',
    nom: 'Utilisation pratique de la VHF ASN (SMDSM)',
    questionsExamen: 10,
    horsExamen: false,
    themes: [
      { id: 'crr-asn-mmsi', code: 'As', nom: 'ASN, voie 70 et MMSI' },
      { id: 'crr-asn-equipements', code: 'Éq', nom: 'VHF ASN fixes et portatives' },
      { id: 'crr-asn-detresse', code: 'Dé', nom: 'Alerte de détresse en ASN' },
      { id: 'crr-asn-urgence-routine', code: 'Ru', nom: 'Urgence, sécurité et routine ASN' },
      { id: 'crr-protection-fausse-alerte', code: 'Fa', nom: 'Essais et fausses alertes' },
      { id: 'crr-navtex', code: 'Nx', nom: 'NAVTEX' },
      { id: 'crr-balises-ais-sart', code: 'Ba', nom: 'Balises, AIS et SART' },
    ],
  },
  {
    id: 'crr-bonus',
    nom: 'Bonus (hors examen)',
    questionsExamen: 0,
    horsExamen: true, // jamais utilisé pour tirer des questions d'examen
    themes: [{ id: 'crr-fluvial-bonus', code: 'Fl', nom: 'La VHF en fluvial' }],
  },
]
