import { useEffect, useState, type FormEvent } from 'react'
import { IconeAmpoule } from '../composants/Icones'
import { TexteCours } from '../composants/TexteCours'
import { aller, annoncer, BadgeStatut, ChoixStatut, ChoixTheme, formaterDate, useAnnonce } from './communs'
import {
  changerStatutFiche,
  chargerFiche,
  chargerFichesAdmin,
  enregistrerFiche,
  messageErreur,
  supprimerFiche,
  type FicheAdmin,
  type NouvelleFiche,
  type ThemeAdmin,
} from './donnees'

// ---------- Liste des fiches, regroupées par thème ----------

export function ListeFiches({ themes }: { themes: ThemeAdmin[] }) {
  const annonce = useAnnonce()
  const [fiches, setFiches] = useState<FicheAdmin[] | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, setEnCours] = useState<string | null>(null)

  useEffect(() => {
    chargerFichesAdmin()
      .then(setFiches)
      .catch((e) => setErreur(messageErreur(e)))
  }, [])

  async function changerStatut(f: FicheAdmin) {
    const statut = f.statut === 'publie' ? 'brouillon' : 'publie'
    setEnCours(f.id)
    setErreur(null)
    try {
      await changerStatutFiche(f.id, statut)
      setFiches((liste) => liste?.map((x) => (x.id === f.id ? { ...x, statut } : x)) ?? null)
    } catch (e) {
      setErreur(messageErreur(e))
    }
    setEnCours(null)
  }

  // On n'affiche que les permis qui ont du contenu (fluvial, CRR)… et ceux qui ont déjà des fiches
  const themesAffiches = themes.filter(
    (t) => t.permis_id === 'fluvial' || t.permis_id === 'crr' || fiches?.some((f) => f.theme_id === t.id),
  )

  return (
    <>
      <section className="adm-barre-titre">
        <h1 className="titre-ecran">Fiches de cours</h1>
        <a href="#/admin/fiches/nouvelle" className="bouton bouton-principal bouton-48 adm-bouton-auto">
          + Nouvelle fiche
        </a>
      </section>
      <p className="texte-aide adm-marge">
        Chaque thème peut avoir une ou plusieurs fiches, affichées dans l'ordre choisi. Tant qu'aucune fiche n'est
        publiée pour un thème, l'app affiche « Le cours de ce thème arrive bientôt » (ou l'exemple de la maquette pour
        les signaux sonores).
      </p>

      {annonce && <p className="adm-annonce">{annonce}</p>}
      {erreur && <p className="message-erreur message-marge">{erreur}</p>}
      {!fiches && !erreur && <p className="texte-intro centre">Chargement…</p>}

      {fiches &&
        themesAffiches.map((t) => {
          const duTheme = fiches.filter((f) => f.theme_id === t.id)
          return (
            <section key={t.id} className="adm-liste">
              <div className="adm-liste-entete">
                <strong className="adm-groupe-titre">
                  <span className="pastille-code adm-pastille">{t.abreviation}</span>
                  {t.permis_id !== 'fluvial' && `${t.permis_id.toUpperCase()} · `}
                  {t.nom}
                </strong>
                <a href={`#/admin/fiches/nouvelle/${t.id}`} className="lien-bouton">
                  + Ajouter
                </a>
              </div>
              {duTheme.length === 0 && <p className="texte-aide adm-aucune">Aucune fiche pour l'instant.</p>}
              {duTheme.map((f) => (
                <article key={f.id} className="adm-ligne">
                  <a href={`#/admin/fiches/${f.id}`} className="adm-ligne-corps">
                    <div className="adm-ligne-badges">
                      <BadgeStatut statut={f.statut} />
                      <span className="adm-ligne-theme">Ordre {f.ordre}</span>
                    </div>
                    <span className="adm-ligne-texte">{f.titre}</span>
                    <span className="adm-ligne-meta">Modifiée le {formaterDate(f.modifie_le)}</span>
                  </a>
                  <div className="adm-ligne-actions">
                    <button
                      className="bouton bouton-secondaire bouton-48 adm-bouton-petit"
                      onClick={() => changerStatut(f)}
                      disabled={enCours !== null}
                    >
                      {f.statut === 'publie' ? 'Dépublier' : 'Publier'}
                    </button>
                  </div>
                </article>
              ))}
            </section>
          )
        })}
    </>
  )
}

// ---------- Création / modification d'une fiche ----------

export function FormulaireFiche({
  themes,
  id,
  themeInitial,
}: {
  themes: ThemeAdmin[]
  id?: string
  themeInitial?: string
}) {
  const [f, setF] = useState<NouvelleFiche | null>(
    id
      ? null
      : () => ({
          theme_id: themeInitial || themes[0]?.id || '',
          titre: themes.find((t) => t.id === themeInitial)?.nom ?? '',
          contenu: '',
          astuce: null,
          ordre: 1,
          statut: 'brouillon',
        }),
  )
  const [onglet, setOnglet] = useState<'ecrire' | 'apercu'>('ecrire')
  const [erreurs, setErreurs] = useState<string[]>([])
  const [enCours, setEnCours] = useState(false)
  const [introuvable, setIntrouvable] = useState(false)

  useEffect(() => {
    if (!id) return
    chargerFiche(id)
      .then((ligne) => {
        if (!ligne) return setIntrouvable(true)
        const { id: _id, cree_le: _c, modifie_le: _m, ...reste } = ligne
        setF(reste)
      })
      .catch((e) => setErreurs([messageErreur(e)]))
  }, [id])

  if (introuvable)
    return (
      <section className="carte-blanche">
        <strong className="carte-titre">Cette fiche n'existe plus.</strong>
        <a href="#/admin/fiches" className="bouton bouton-secondaire bouton-48">
          Retour aux fiches
        </a>
      </section>
    )
  if (!f) return <p className="texte-intro centre">{erreurs[0] ?? 'Chargement…'}</p>

  const maj = (partiel: Partial<NouvelleFiche>) => setF((x) => (x ? { ...x, ...partiel } : x))

  async function enregistrer(e: FormEvent) {
    e.preventDefault()
    if (!f) return
    const propre: NouvelleFiche = {
      ...f,
      titre: f.titre.trim(),
      contenu: f.contenu.trim(),
      astuce: f.astuce?.trim() || null,
      ordre: Number.isFinite(f.ordre) ? Math.round(f.ordre) : 1,
    }
    const problemes: string[] = []
    if (!propre.theme_id) problemes.push('Choisissez un thème.')
    if (!propre.titre) problemes.push('Le titre est vide.')
    if (propre.statut === 'publie' && !propre.contenu) problemes.push('Le contenu est vide : impossible de publier.')
    setErreurs(problemes)
    if (problemes.length) return
    setEnCours(true)
    try {
      await enregistrerFiche(propre, id)
      annoncer(id ? 'Modifications enregistrées.' : 'Fiche enregistrée.')
      aller('/admin/fiches')
    } catch (err) {
      setErreurs([messageErreur(err)])
      setEnCours(false)
    }
  }

  async function supprimer() {
    if (!id || !window.confirm('Supprimer définitivement cette fiche ?')) return
    setEnCours(true)
    try {
      await supprimerFiche(id)
      annoncer('Fiche supprimée.')
      aller('/admin/fiches')
    } catch (err) {
      setErreurs([messageErreur(err)])
      setEnCours(false)
    }
  }

  return (
    <form className="adm-formulaire" onSubmit={enregistrer}>
      <section className="adm-barre-titre">
        <a href="#/admin/fiches" className="lien-bouton">
          ← Toutes les fiches
        </a>
      </section>
      <section className="adm-barre-titre">
        <h1 className="titre-ecran">{id ? 'Modifier la fiche' : 'Nouvelle fiche'}</h1>
      </section>

      <section className="carte-blanche">
        <label className="champ">
          <span className="champ-libelle">Thème</span>
          <ChoixTheme themes={themes} valeur={f.theme_id} onChange={(theme_id) => maj({ theme_id })} />
        </label>
        <div className="adm-deux-champs">
          <label className="champ adm-champ-large">
            <span className="champ-libelle">Titre</span>
            <input className="champ-saisie" value={f.titre} onChange={(e) => maj({ titre: e.target.value })} />
          </label>
          <label className="champ adm-champ-ordre">
            <span className="champ-libelle">Ordre</span>
            <input
              className="champ-saisie"
              type="number"
              min={0}
              value={f.ordre}
              onChange={(e) => maj({ ordre: Number(e.target.value) })}
            />
          </label>
        </div>
      </section>

      <section className="carte-blanche">
        <div className="adm-segments" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'ecrire'}
            className={onglet === 'ecrire' ? 'adm-segment actif' : 'adm-segment'}
            onClick={() => setOnglet('ecrire')}
          >
            Écrire
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={onglet === 'apercu'}
            className={onglet === 'apercu' ? 'adm-segment actif' : 'adm-segment'}
            onClick={() => setOnglet('apercu')}
          >
            Aperçu
          </button>
        </div>

        {onglet === 'ecrire' ? (
          <>
            <label className="champ">
              <span className="champ-libelle">Contenu du cours</span>
              <textarea
                className="champ-saisie champ-zone adm-contenu"
                rows={16}
                value={f.contenu}
                onChange={(e) => maj({ contenu: e.target.value })}
              />
            </label>
            <details className="adm-aide">
              <summary>Mise en forme : titres, listes, gras, tableaux</summary>
              <pre>{`## Un titre
### Un sous-titre

Un paragraphe. Une ligne vide pour passer au suivant.
Du texte en **gras** ou en *italique*.

- un élément de liste
- un autre élément

1. première étape
2. deuxième étape

| Signal | Signification |
| --- | --- |
| 1 son bref | ... |`}</pre>
            </details>
          </>
        ) : (
          <div className="adm-apercu">
            {f.contenu.trim() ? <TexteCours texte={f.contenu} /> : <p className="texte-aide">Rien à afficher.</p>}
            {f.astuce?.trim() && (
              <div className="astuce adm-astuce-apercu">
                <IconeAmpoule />
                <div className="astuce-corps">
                  <strong className="astuce-titre">Astuce mémo</strong>
                  <p className="astuce-texte">{f.astuce}</p>
                </div>
              </div>
            )}
          </div>
        )}

        <label className="champ">
          <span className="champ-libelle">Astuce mémo (facultatif, encadré rouge en bas de la fiche)</span>
          <textarea
            className="champ-saisie champ-zone"
            rows={2}
            value={f.astuce ?? ''}
            onChange={(e) => maj({ astuce: e.target.value })}
          />
        </label>
      </section>

      <section className="carte-blanche">
        <div className="champ">
          <span className="champ-libelle">Statut</span>
          <ChoixStatut valeur={f.statut} onChange={(statut) => maj({ statut })} />
          <span className="texte-aide">Seules les fiches « Publié » apparaissent dans l'app.</span>
        </div>
      </section>

      {erreurs.length > 0 && (
        <div className="message-erreur message-marge" role="alert">
          {erreurs.map((m) => (
            <div key={m}>{m}</div>
          ))}
        </div>
      )}

      <section className="actions">
        <button className="bouton bouton-principal" type="submit" disabled={enCours}>
          {enCours ? 'Enregistrement…' : 'Enregistrer'}
        </button>
        {id && (
          <button type="button" className="lien-bouton adm-lien-danger" onClick={supprimer} disabled={enCours}>
            Supprimer cette fiche
          </button>
        )}
      </section>
    </form>
  )
}
