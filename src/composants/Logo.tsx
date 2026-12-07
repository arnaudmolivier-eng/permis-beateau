// Logo « Horizon » : disque cerclé de marine, soleil rouge cocarde, mer aux vagues arrondies.
export function Logo({ taille = 30 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" role="img" aria-label="Logo Balisa">
      <defs>
        <clipPath id="disqueLogo">
          <circle cx="50" cy="50" r="43" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="46" fill="none" stroke="#14295E" strokeWidth="6" />
      <g clipPath="url(#disqueLogo)">
        <circle cx="50" cy="44" r="12" fill="#C8102E" />
        <path d="M0 62 q8.5 -6 17 0 t17 0 t17 0 t17 0 t17 0 t17 0 V100 H0 Z" fill="#14295E" />
      </g>
    </svg>
  )
}
