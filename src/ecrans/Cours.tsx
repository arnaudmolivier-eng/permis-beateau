import { BarreNavigation } from '../composants/BarreNavigation'
import { IconeRetour } from '../composants/Icones'
import { modulesDe, themesDe, trouverPermis } from '../donnees/catalogue'
import type { Theme } from '../donnees/exemple'
import { useApercu, usePermis } from '../moteur/permis'

// Ordre d'affichage dans l'onglet Cours
const ordreOptions = ['cotier', 'fluvial', 'crr']

// Onglet Cours, 1er niveau : choix de l'option (côtière, fluviale, CRR)
export function ChoixOption() {
  const { liste, accessible } = usePermis()
  const options = ordreOptions.map((id) => liste.find((p) => p.id === id)!).filter(Boolean)

  return (
    <div className="ecran">
      <header className="entete-accueil entete-progres">
        <p className="sous-titre">Fiches de cours</p>
        <h1 className="titre-ecran">Choisissez votre permis</h1>
      </header>

      <section className="liste-options">
        {options.map((p) =>
          accessible(p.id) ? (
            <a key={p.id} href={`#/cours/${p.id}`} className="carte-option">
              <div className="option-corps">
                <span className="option-nom">{p.option}</span>
                <span className="option-description">{p.description}</span>
                <span className="option-detail">{themesDe(p.id).length} thèmes</span>
              </div>
              <span className="option-fleche" aria-hidden="true">
                <IconeRetour />
              </span>
            </a>
          ) : (
            <div key={p.id} className="carte-option inactive" aria-disabled="true">
              <div className="option-corps">
                <span className="option-nom">{p.option}</span>
                <span className="option-description">{p.description}</span>
              </div>
              <span className="badge-bientot">Bientôt</span>
            </div>
          ),
        )}
      </section>

      <div className="espace" />
      <BarreNavigation actif="cours" />
    </div>
  )
}

function LigneTheme({ t, numero, permisId }: { t: Theme; numero: number; permisId: string }) {
  return (
    <a href={`#/cours/${permisId}/${t.id}`} className="ligne-theme">
      <div className="pastille-code">{t.code}</div>
      <div className="ligne-theme-corps">
        <span className="ligne-theme-surtitre">Thème {numero}</span>
        <span className="ligne-theme-nom">{t.nom}</span>
      </div>
      <span className="option-fleche" aria-hidden="true">
        <IconeRetour taille={18} />
      </span>
    </a>
  )
}

// Onglet Cours, 2e niveau : les thèmes d'une option (regroupés par module pour le CRR)
export function ListeThemes({ permisId }: { permisId: string }) {
  const p = trouverPermis(permisId)
  const { pret, accessible } = useApercu(p.id)
  const modules = modulesDe(p.id)
  const themes = themesDe(p.id)

  return (
    <div className="ecran">
      <header className="entete-retour">
        <a href="#/cours" className="bouton-carre" aria-label="Retour au choix du permis">
          <IconeRetour />
        </a>
        <span className="sous-titre-petit">Fiches de cours</span>
      </header>

      <section className="fiche-intro">
        <h1 className="titre-ecran">{p.option}</h1>
        <p className="texte-intro">{p.description}</p>
      </section>

      {!pret ? (
        <p className="texte-intro centre">Chargement…</p>
      ) : !accessible ? (
        <section className="carte-vide">
          <strong>Bientôt disponible</strong>
          <p>Les cours de ce permis sont en préparation.</p>
        </section>
      ) : (
        <section className="section-themes section-themes-cours">
          {modules
            ? modules.map((m) => (
                <div key={m.id} className="groupe-module">
                  <h2 className="titre-module">{m.nom}</h2>
                  {m.themes.map((t) => (
                    <LigneTheme key={t.id} t={t} numero={themes.indexOf(t) + 1} permisId={p.id} />
                  ))}
                </div>
              ))
            : themes.map((t, i) => <LigneTheme key={t.id} t={t} numero={i + 1} permisId={p.id} />)}
        </section>
      )}

      <div className="espace" />
      <BarreNavigation actif="cours" />
    </div>
  )
}
