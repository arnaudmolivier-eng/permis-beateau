// Icônes au trait (style outline), reprises de la maquette.
type P = { taille?: number }

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const IconeAccueil = ({ taille = 22 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base}>
    <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  </svg>
)
export const IconeCours = ({ taille = 22 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base}>
    <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
    <path d="M4 21V5" />
  </svg>
)
export const IconeExamens = ({ taille = 22 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base}>
    <path d="M9 11l2 2 4-4" />
    <rect x="4" y="3" width="16" height="18" rx="2" />
  </svg>
)
export const IconeProgres = ({ taille = 22 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base}>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>
)
export const IconeChrono = ({ taille = 18, aiguille = true }: P & { aiguille?: boolean }) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base}>
    <circle cx="12" cy="13" r="8" />
    <path d={aiguille ? 'M12 9v4l2 2M9 2h6' : 'M12 9v4l2 2'} />
  </svg>
)
export const IconeRetour = ({ taille = 20 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base}>
    <path d="M15 18l-6-6 6-6" />
  </svg>
)
export const IconeFermer = ({ taille = 20 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)
export const IconeAmpoule = ({ taille = 22 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base} stroke="#C8102E" style={{ flexShrink: 0 }}>
    <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
  </svg>
)
export const IconeHautParleur = ({ taille = 40 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base} strokeWidth={1.8}>
    <path d="M11 5L6 9H3v6h3l5 4z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
  </svg>
)
export const IconeCompte = ({ taille = 22 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
)
export const IconeEmail = ({ taille = 32 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </svg>
)
// Encadré « À retenir » : un signet, en marine
export const IconeRetenir = ({ taille = 22 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base} stroke="#14295E" style={{ flexShrink: 0 }}>
    <path d="M6 3h12v18l-6-4-6 4z" />
  </svg>
)
// Encadré « Le piège » : un triangle d'attention, en rouge cocarde
export const IconeAttention = ({ taille = 22 }: P) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24" {...base} stroke="#C8102E" style={{ flexShrink: 0 }}>
    <path d="M10.3 3.9L2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    <path d="M12 9v4M12 17h.01" />
  </svg>
)
