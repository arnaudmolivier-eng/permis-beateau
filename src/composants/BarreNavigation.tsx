import { lienExamen } from '../donnees/catalogue'
import { usePermis } from '../moteur/permis'
import { IconeAccueil, IconeCours, IconeExamens, IconeProgres } from './Icones'

export type Onglet = 'accueil' | 'cours' | 'examens' | 'progres'

const onglets = [
  { id: 'accueil', libelle: 'Accueil', lien: '#/', Icone: IconeAccueil },
  { id: 'cours', libelle: 'Cours', lien: '#/cours', Icone: IconeCours },
  { id: 'examens', libelle: 'Examens', lien: '#/examen', Icone: IconeExamens },
  { id: 'progres', libelle: 'Progrès', lien: '#/progres', Icone: IconeProgres },
] as const

// Barre de navigation en bas de l'écran, 4 onglets.
// L'onglet Examens lance l'examen blanc du permis choisi sur l'Accueil.
export function BarreNavigation({ actif }: { actif?: Onglet }) {
  const { permis } = usePermis()
  return (
    <nav className="barre-nav" aria-label="Navigation principale">
      {onglets.map(({ id, libelle, lien, Icone }) => (
        <a
          key={id}
          href={id === 'examens' ? lienExamen(permis.id) : lien}
          className={id === actif ? 'onglet actif' : 'onglet'}
          aria-current={id === actif ? 'page' : undefined}
        >
          <Icone />
          {libelle}
        </a>
      ))}
    </nav>
  )
}
