import { useEffect, useState } from 'react'
import { LIBELLES_STATUT, type Statut, type ThemeAdmin } from './donnees'

// Petits éléments partagés par les écrans d'administration

export function BadgeStatut({ statut }: { statut: Statut }) {
  return <span className={`adm-badge adm-badge-${statut}`}>{LIBELLES_STATUT[statut]}</span>
}

export function BadgeTest() {
  return (
    <span className="adm-badge adm-badge-test" title="Question factice de l'étape 5, à supprimer avant le lancement">
      Test
    </span>
  )
}

export function ChoixStatut({ valeur, onChange }: { valeur: Statut; onChange: (s: Statut) => void }) {
  return (
    <div className="adm-segments" role="radiogroup" aria-label="Statut">
      {(Object.keys(LIBELLES_STATUT) as Statut[]).map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={valeur === s}
          className={valeur === s ? `adm-segment actif adm-segment-${s}` : 'adm-segment'}
          onClick={() => onChange(s)}
        >
          {LIBELLES_STATUT[s]}
        </button>
      ))}
    </div>
  )
}

// Liste déroulante des thèmes, regroupés par permis
export function ChoixTheme({
  themes,
  valeur,
  onChange,
  tous,
}: {
  themes: ThemeAdmin[]
  valeur: string
  onChange: (id: string) => void
  tous?: string // libellé de l'option « tous les thèmes »
}) {
  const permis = [...new Set(themes.map((t) => t.permis_id))]
  return (
    <select className="champ-saisie adm-select" value={valeur} onChange={(e) => onChange(e.target.value)}>
      {tous !== undefined && <option value="">{tous}</option>}
      {permis.map((p) => (
        <optgroup key={p} label={p.charAt(0).toUpperCase() + p.slice(1)}>
          {themes
            .filter((t) => t.permis_id === p)
            .map((t) => (
              <option key={t.id} value={t.id}>
                {t.nom}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  )
}

export function formaterDate(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
}

// Message affiché une fois après un enregistrement (« Question enregistrée »…)
let flash: string | null = null
export function annoncer(message: string) {
  flash = message
}
export function useAnnonce() {
  const [message] = useState(() => flash)
  useEffect(() => {
    flash = null
  }, [])
  return message
}

export function aller(adresse: string) {
  window.location.hash = adresse
}
