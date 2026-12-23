import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { cheminImageValide, urlImage } from '../moteur/images'
import { aller, annoncer, BadgeStatut, BadgeTest, ChoixStatut, ChoixTheme, formaterDate, useAnnonce } from './communs'
import {
  changerStatutQuestions,
  chargerQuestion,
  chargerQuestionsAdmin,
  chargerSignalements,
  enregistrerQuestion,
  estQuestionTest,
  LIBELLES_STATUT,
  marquerSignalement,
  messageErreur,
  supprimerQuestion,
  type Lettre,
  type NouvelleQuestion,
  type QuestionAdmin,
  type SignalementAdmin,
  type Statut,
  type ThemeAdmin,
} from './donnees'

// Filtres gardés en mémoire quand on ouvre une question puis qu'on revient à la liste
const filtres = {
  recherche: '',
  theme: '',
  statut: '' as Statut | '',
  origine: 'toutes' as 'toutes' | 'vraies' | 'test',
}

// Dernier thème et dernière source saisis : repris pour la question suivante
const derniereSaisie = { theme: '', source: '' }

const PAR_PAGE = 100

// ---------- Liste des questions ----------

export function ListeQuestions({ themes }: { themes: ThemeAdmin[] }) {
  const annonce = useAnnonce()
  const [questions, setQuestions] = useState<QuestionAdmin[] | null>(null)
  const [signales, setSignales] = useState<Map<string, number>>(new Map())
  const [erreur, setErreur] = useState<string | null>(null)
  const [f, setF] = useState({ ...filtres })
  const [nombre, setNombre] = useState(PAR_PAGE)
  const [enCours, setEnCours] = useState<string | null>(null)

  useEffect(() => {
    chargerQuestionsAdmin()
      .then(setQuestions)
      .catch((e) => setErreur(messageErreur(e)))
    chargerSignalements()
      .then((s) => {
        const m = new Map<string, number>()
        s.filter((x) => !x.traite).forEach((x) => m.set(x.question_id, (m.get(x.question_id) ?? 0) + 1))
        setSignales(m)
      })
      .catch(() => {})
  }, [])

  function filtrer(partiel: Partial<typeof filtres>) {
    Object.assign(filtres, partiel)
    setF({ ...filtres })
    setNombre(PAR_PAGE)
  }

  const themeParId = useMemo(() => new Map(themes.map((t) => [t.id, t])), [themes])

  const visibles = useMemo(() => {
    if (!questions) return []
    const mot = f.recherche.trim().toLowerCase()
    return questions.filter((q) => {
      const test = estQuestionTest(q)
      if (f.origine === 'vraies' && test) return false
      if (f.origine === 'test' && !test) return false
      if (f.theme && q.theme_id !== f.theme) return false
      if (f.statut && q.statut !== f.statut) return false
      if (mot && !`${q.enonce} ${q.source ?? ''} ${q.explication ?? ''}`.toLowerCase().includes(mot)) return false
      return true
    })
  }, [questions, f])

  const compte = (filtre: (q: QuestionAdmin) => boolean) => questions?.filter(filtre).length ?? 0
  const relues = visibles.filter((q) => q.statut === 'relu')

  async function changerStatut(ids: string[], statut: Statut) {
    setEnCours(ids.length === 1 ? ids[0] : 'lot')
    setErreur(null)
    try {
      await changerStatutQuestions(ids, statut)
      setQuestions((qs) => qs?.map((q) => (ids.includes(q.id) ? { ...q, statut } : q)) ?? null)
    } catch (e) {
      setErreur(messageErreur(e))
    }
    setEnCours(null)
  }

  function publierRelues() {
    if (!window.confirm(`Publier les ${relues.length} questions relues affichées ? Elles apparaîtront dans l'app.`)) return
    changerStatut(
      relues.map((q) => q.id),
      'publie',
    )
  }

  return (
    <>
      <section className="adm-barre-titre">
        <h1 className="titre-ecran">Questions</h1>
        <a href="#/admin/questions/nouvelle" className="bouton bouton-principal bouton-48 adm-bouton-auto">
          + Nouvelle question
        </a>
      </section>

      {annonce && <p className="adm-annonce">{annonce}</p>}
      {erreur && <p className="message-erreur message-marge">{erreur}</p>}

      {questions && (
        <section className="adm-chiffres">
          <Chiffre valeur={compte((q) => !estQuestionTest(q))} libelle="Mes questions" />
          <Chiffre valeur={compte((q) => !estQuestionTest(q) && q.statut === 'publie')} libelle="Publiées" />
          <Chiffre valeur={compte((q) => q.statut === 'brouillon')} libelle="Brouillons" />
          <Chiffre valeur={compte((q) => q.statut === 'relu')} libelle="Relues" />
          <Chiffre valeur={compte(estQuestionTest)} libelle="De test" rouge />
        </section>
      )}

      <section className="adm-filtres">
        <input
          className="champ-saisie adm-recherche"
          type="search"
          placeholder="Rechercher dans l'énoncé, la source…"
          value={f.recherche}
          onChange={(e) => filtrer({ recherche: e.target.value })}
        />
        <ChoixTheme themes={themes} valeur={f.theme} onChange={(theme) => filtrer({ theme })} tous="Tous les thèmes" />
        <select
          className="champ-saisie adm-select"
          value={f.statut}
          onChange={(e) => filtrer({ statut: e.target.value as Statut | '' })}
        >
          <option value="">Tous les statuts</option>
          {(Object.keys(LIBELLES_STATUT) as Statut[]).map((s) => (
            <option key={s} value={s}>
              {LIBELLES_STATUT[s]}
            </option>
          ))}
        </select>
        <select
          className="champ-saisie adm-select"
          value={f.origine}
          onChange={(e) => filtrer({ origine: e.target.value as typeof filtres.origine })}
        >
          <option value="toutes">Vraies questions et questions de test</option>
          <option value="vraies">Mes vraies questions seulement</option>
          <option value="test">Questions de test seulement</option>
        </select>
      </section>

      {!questions && !erreur && <p className="texte-intro centre">Chargement…</p>}

      {questions && (
        <section className="adm-liste">
          <div className="adm-liste-entete">
            <span className="sous-titre-petit">
              {visibles.length} question{visibles.length > 1 ? 's' : ''} affichée{visibles.length > 1 ? 's' : ''}
            </span>
            {relues.length > 0 && (
              <button className="lien-bouton" onClick={publierRelues} disabled={enCours !== null}>
                {relues.length > 1 ? `Publier les ${relues.length} relues` : 'Publier la question relue'}
              </button>
            )}
          </div>

          {visibles.length === 0 && (
            <div className="carte-blanche adm-vide">
              <strong>Aucune question ne correspond.</strong>
              <p className="texte-aide">Changez les filtres ou ajoutez une question.</p>
            </div>
          )}

          {visibles.slice(0, nombre).map((q) => {
            const theme = themeParId.get(q.theme_id)
            const nbSignales = signales.get(q.id) ?? 0
            return (
              <article key={q.id} className="adm-ligne">
                <a href={`#/admin/questions/${q.id}`} className="adm-ligne-corps">
                  <div className="adm-ligne-badges">
                    <BadgeStatut statut={q.statut} />
                    {estQuestionTest(q) && <BadgeTest />}
                    {nbSignales > 0 && (
                      <span className="adm-badge adm-badge-signal">
                        {nbSignales} signalement{nbSignales > 1 ? 's' : ''}
                      </span>
                    )}
                    <span className="adm-ligne-theme">{theme?.nom ?? 'Thème inconnu'}</span>
                  </div>
                  <span className="adm-ligne-texte">{q.enonce}</span>
                  <span className="adm-ligne-meta">
                    {q.source ? `Source : ${q.source}` : 'Source manquante'} · modifiée le {formaterDate(q.modifie_le)}
                  </span>
                </a>
                <div className="adm-ligne-actions">
                  {q.statut === 'publie' ? (
                    <button
                      className="bouton bouton-secondaire bouton-48 adm-bouton-petit"
                      onClick={() => changerStatut([q.id], 'brouillon')}
                      disabled={enCours !== null}
                    >
                      Dépublier
                    </button>
                  ) : (
                    <button
                      className="bouton bouton-secondaire bouton-48 adm-bouton-petit"
                      onClick={() => changerStatut([q.id], 'publie')}
                      disabled={enCours !== null || !q.source}
                      title={q.source ? undefined : 'Ajoutez une source avant de publier'}
                    >
                      Publier
                    </button>
                  )}
                </div>
              </article>
            )
          })}

          {visibles.length > nombre && (
            <button className="bouton bouton-secondaire bouton-48" onClick={() => setNombre((n) => n + PAR_PAGE)}>
              Afficher {Math.min(PAR_PAGE, visibles.length - nombre)} de plus
            </button>
          )}
        </section>
      )}
    </>
  )
}

function Chiffre({ valeur, libelle, rouge }: { valeur: number; libelle: string; rouge?: boolean }) {
  return (
    <div className={rouge ? 'adm-chiffre rouge' : 'adm-chiffre'}>
      <span className="adm-chiffre-valeur">{valeur}</span>
      <span className="adm-chiffre-libelle">{libelle}</span>
    </div>
  )
}

// ---------- Création / modification d'une question ----------

const LETTRES: Lettre[] = ['A', 'B', 'C', 'D']
const CHAMP_REPONSE = { A: 'reponse_a', B: 'reponse_b', C: 'reponse_c', D: 'reponse_d' } as const

function questionVide(themes: ThemeAdmin[]): NouvelleQuestion {
  const themeFiltre = filtres.theme
  return {
    theme_id: derniereSaisie.theme || themeFiltre || themes[0]?.id || '',
    enonce: '',
    image_url: null,
    reponse_a: '',
    reponse_b: '',
    reponse_c: null,
    reponse_d: null,
    bonne_reponse: 'A',
    explication: null,
    source: derniereSaisie.source || null,
    statut: 'brouillon',
  }
}

// Règles vérifiées avant d'enregistrer
function verifier(q: NouvelleQuestion): string[] {
  const erreurs: string[] = []
  if (!q.theme_id) erreurs.push('Choisissez un thème.')
  if (!q.enonce.trim()) erreurs.push("L'énoncé est vide.")
  if (!q.reponse_a.trim() || !q.reponse_b.trim()) erreurs.push('Les réponses A et B sont obligatoires.')
  if (!q.reponse_c?.trim() && q.reponse_d?.trim()) erreurs.push('Remplissez la réponse C avant la D.')
  if (!q[CHAMP_REPONSE[q.bonne_reponse]]?.trim())
    erreurs.push(`La bonne réponse est ${q.bonne_reponse}, mais cette réponse est vide.`)
  if (q.statut === 'publie' && !q.source?.trim())
    erreurs.push('Indiquez la source réglementaire avant de publier la question.')
  if (q.image_url?.trim() && !cheminImageValide(q.image_url.trim()))
    erreurs.push("Image : mettez une adresse https://… ou un chemin d'image déposée (ex. signalisation/A1.png)")
  return erreurs
}

// Espaces superflus retirés, champs facultatifs vides → null
function nettoyer(q: NouvelleQuestion): NouvelleQuestion {
  const vide = (s: string | null) => (s?.trim() ? s.trim() : null)
  return {
    ...q,
    enonce: q.enonce.trim(),
    reponse_a: q.reponse_a.trim(),
    reponse_b: q.reponse_b.trim(),
    reponse_c: vide(q.reponse_c),
    reponse_d: vide(q.reponse_d),
    image_url: vide(q.image_url),
    explication: vide(q.explication),
    source: vide(q.source),
  }
}

export function FormulaireQuestion({ themes, id }: { themes: ThemeAdmin[]; id?: string }) {
  const [q, setQ] = useState<NouvelleQuestion | null>(id ? null : () => questionVide(themes))
  const [origine, setOrigine] = useState<QuestionAdmin | null>(null)
  const [signalements, setSignalements] = useState<SignalementAdmin[]>([])
  const [erreurs, setErreurs] = useState<string[]>([])
  const [enCours, setEnCours] = useState(false)
  const [introuvable, setIntrouvable] = useState(false)
  const [annonce, setAnnonce] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    chargerQuestion(id)
      .then((ligne) => {
        if (!ligne) return setIntrouvable(true)
        setOrigine(ligne)
        const { id: _id, cree_le: _c, modifie_le: _m, ...reste } = ligne
        setQ(reste)
      })
      .catch((e) => setErreurs([messageErreur(e)]))
    chargerSignalements(id)
      .then(setSignalements)
      .catch(() => {})
  }, [id])

  if (introuvable)
    return (
      <section className="carte-blanche">
        <strong className="carte-titre">Cette question n'existe plus.</strong>
        <a href="#/admin/questions" className="bouton bouton-secondaire bouton-48">
          Retour à la liste
        </a>
      </section>
    )
  if (!q) return <p className="texte-intro centre">{erreurs[0] ?? 'Chargement…'}</p>

  const maj = (partiel: Partial<NouvelleQuestion>) => setQ((x) => (x ? { ...x, ...partiel } : x))

  async function enregistrer(e: FormEvent, puisNouvelle = false) {
    e.preventDefault()
    if (!q) return
    const propre = nettoyer(q)
    const problemes = verifier(propre)
    setErreurs(problemes)
    if (problemes.length) return
    setEnCours(true)
    try {
      await enregistrerQuestion(propre, id)
      derniereSaisie.theme = propre.theme_id
      derniereSaisie.source = propre.source ?? ''
      if (puisNouvelle) {
        setQ(questionVide(themes))
        setErreurs([])
        setEnCours(false)
        setAnnonce('Question enregistrée. Vous pouvez saisir la suivante.')
        window.scrollTo(0, 0)
        return
      }
      annoncer(id ? 'Modifications enregistrées.' : 'Question enregistrée.')
      aller('/admin/questions')
    } catch (err) {
      setErreurs([messageErreur(err)])
      setEnCours(false)
    }
  }

  async function supprimer() {
    if (!id) return
    if (
      !window.confirm(
        'Supprimer définitivement cette question ? Les réponses déjà données par les utilisateurs à cette question seront aussi effacées.',
      )
    )
      return
    setEnCours(true)
    try {
      await supprimerQuestion(id)
      annoncer('Question supprimée.')
      aller('/admin/questions')
    } catch (err) {
      setErreurs([messageErreur(err)])
      setEnCours(false)
    }
  }

  async function basculerSignalement(s: SignalementAdmin) {
    try {
      await marquerSignalement(s.id, !s.traite)
      setSignalements((liste) => liste.map((x) => (x.id === s.id ? { ...x, traite: !s.traite } : x)))
    } catch (err) {
      setErreurs([messageErreur(err)])
    }
  }

  return (
    <form className="adm-formulaire" onSubmit={(e) => enregistrer(e)}>
      <section className="adm-barre-titre">
        <a href="#/admin/questions" className="lien-bouton">
          ← Toutes les questions
        </a>
      </section>
      <section className="adm-barre-titre">
        <h1 className="titre-ecran">{id ? 'Modifier la question' : 'Nouvelle question'}</h1>
        {origine && estQuestionTest(origine) && <BadgeTest />}
      </section>
      {annonce && <p className="adm-annonce">{annonce}</p>}

      {signalements.length > 0 && (
        <section className="carte-blanche adm-signalements-question">
          <strong className="carte-titre">Signalements sur cette question</strong>
          {signalements.map((s) => (
            <div key={s.id} className={s.traite ? 'adm-signalement traite' : 'adm-signalement'}>
              <p className="adm-signalement-message">« {s.message} »</p>
              <div className="adm-signalement-pied">
                <span className="sous-titre-petit">
                  {formaterDate(s.date)} · {s.traite ? 'Traité' : 'À traiter'}
                </span>
                <button type="button" className="lien-bouton" onClick={() => basculerSignalement(s)}>
                  {s.traite ? 'Rouvrir' : 'Marquer comme traité'}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="carte-blanche">
        <label className="champ">
          <span className="champ-libelle">Thème</span>
          <ChoixTheme themes={themes} valeur={q.theme_id} onChange={(theme_id) => maj({ theme_id })} />
        </label>
        <label className="champ">
          <span className="champ-libelle">Énoncé</span>
          <textarea
            className="champ-saisie champ-zone"
            rows={3}
            value={q.enonce}
            onChange={(e) => maj({ enonce: e.target.value })}
            placeholder="Ex. : Que signifie ce panneau ?"
          />
        </label>
        <label className="champ">
          <span className="champ-libelle">
            Image (facultatif) : chemin d'une image déposée (ex. signalisation/A1.png) ou adresse https
          </span>
          <input
            className="champ-saisie"
            type="text"
            value={q.image_url ?? ''}
            onChange={(e) => maj({ image_url: e.target.value })}
            placeholder="signalisation/A1.png"
          />
        </label>
        {q.image_url?.trim() && cheminImageValide(q.image_url.trim()) && (
          <img className="question-image" src={urlImage(q.image_url) ?? undefined} alt="" />
        )}
      </section>

      <section className="carte-blanche">
        <div className="champ">
          <span className="champ-libelle">Réponses (A et B obligatoires, C et D facultatives)</span>
          <span className="texte-aide">Cliquez sur la lettre de la bonne réponse : elle passe en vert.</span>
        </div>
        {LETTRES.map((l) => {
          const champ = CHAMP_REPONSE[l]
          const bonne = q.bonne_reponse === l
          return (
            <div key={l} className="adm-reponse">
              <button
                type="button"
                className={bonne ? 'adm-lettre bonne' : 'adm-lettre'}
                onClick={() => maj({ bonne_reponse: l })}
                aria-pressed={bonne}
                aria-label={`Réponse ${l} : ${bonne ? 'bonne réponse' : 'marquer comme bonne réponse'}`}
              >
                {l}
              </button>
              <input
                className="champ-saisie adm-reponse-saisie"
                value={q[champ] ?? ''}
                onChange={(e) => maj({ [champ]: e.target.value })}
                placeholder={l === 'A' || l === 'B' ? `Réponse ${l}` : `Réponse ${l} (facultative)`}
                aria-label={`Réponse ${l}`}
              />
            </div>
          )
        })}
      </section>

      <section className="carte-blanche">
        <label className="champ">
          <span className="champ-libelle">Explication (affichée après la réponse)</span>
          <textarea
            className="champ-saisie champ-zone"
            rows={3}
            value={q.explication ?? ''}
            onChange={(e) => maj({ explication: e.target.value })}
          />
        </label>
        <label className="champ">
          <span className="champ-libelle">Source réglementaire (obligatoire pour publier)</span>
          <input
            className="champ-saisie"
            value={q.source ?? ''}
            onChange={(e) => maj({ source: e.target.value })}
            placeholder="Ex. : Règlement général de police, article…"
          />
        </label>
        <div className="champ">
          <span className="champ-libelle">Statut</span>
          <ChoixStatut valeur={q.statut} onChange={(statut) => maj({ statut })} />
          <span className="texte-aide">Seules les questions « Publié » apparaissent dans l'app.</span>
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
        {!id && (
          <button type="button" className="bouton bouton-secondaire" disabled={enCours} onClick={(e) => enregistrer(e, true)}>
            Enregistrer et saisir la suivante
          </button>
        )}
        {id && (
          <button type="button" className="lien-bouton adm-lien-danger" onClick={supprimer} disabled={enCours}>
            Supprimer cette question
          </button>
        )}
      </section>
    </form>
  )
}

