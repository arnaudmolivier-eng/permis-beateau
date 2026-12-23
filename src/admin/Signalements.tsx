import { useEffect, useMemo, useState } from 'react'
import { BadgeStatut, BadgeTest, formaterDate } from './communs'
import {
  chargerSignalements,
  estQuestionTest,
  marquerSignalement,
  messageErreur,
  type SignalementAdmin,
  type ThemeAdmin,
} from './donnees'

type Filtre = 'a-traiter' | 'traites' | 'tous'

// Erreurs signalées par les utilisateurs sur les questions
export function Signalements({ themes }: { themes: ThemeAdmin[] }) {
  const [liste, setListe] = useState<SignalementAdmin[] | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [filtre, setFiltre] = useState<Filtre>('a-traiter')
  const themeParId = useMemo(() => new Map(themes.map((t) => [t.id, t])), [themes])

  useEffect(() => {
    chargerSignalements()
      .then(setListe)
      .catch((e) => setErreur(messageErreur(e)))
  }, [])

  async function basculer(s: SignalementAdmin) {
    setErreur(null)
    try {
      await marquerSignalement(s.id, !s.traite)
      setListe((l) => l?.map((x) => (x.id === s.id ? { ...x, traite: !s.traite } : x)) ?? null)
    } catch (e) {
      setErreur(messageErreur(e))
    }
  }

  const visibles = (liste ?? []).filter((s) =>
    filtre === 'tous' ? true : filtre === 'traites' ? s.traite : !s.traite,
  )
  const nb = (traite: boolean) => (liste ?? []).filter((s) => s.traite === traite).length

  return (
    <>
      <section className="adm-barre-titre">
        <h1 className="titre-ecran">Signalements</h1>
      </section>
      <p className="texte-aide adm-marge">
        Les utilisateurs peuvent signaler une erreur sous chaque question. Corrigez la question, puis marquez le
        signalement comme traité.
      </p>

      <nav className="pastilles adm-pastilles" aria-label="Filtrer les signalements">
        {(
          [
            ['a-traiter', `À traiter (${nb(false)})`],
            ['traites', `Traités (${nb(true)})`],
            ['tous', 'Tous'],
          ] as [Filtre, string][]
        ).map(([id, libelle]) => (
          <button
            key={id}
            className={filtre === id ? 'pastille active' : 'pastille'}
            aria-pressed={filtre === id}
            onClick={() => setFiltre(id)}
          >
            {libelle}
          </button>
        ))}
      </nav>

      {erreur && <p className="message-erreur message-marge">{erreur}</p>}
      {!liste && !erreur && <p className="texte-intro centre">Chargement…</p>}

      {liste && (
        <section className="adm-liste">
          {visibles.length === 0 && (
            <div className="carte-blanche adm-vide">
              <strong>{filtre === 'a-traiter' ? 'Aucun signalement à traiter.' : 'Aucun signalement.'}</strong>
            </div>
          )}
          {visibles.map((s) => (
            <article key={s.id} className={s.traite ? 'carte-blanche adm-signal traite' : 'carte-blanche adm-signal'}>
              <span className="sous-titre-petit">
                Signalé le {formaterDate(s.date)} {s.traite && '· Traité'}
              </span>
              <p className="adm-signalement-message">« {s.message} »</p>
              {s.question ? (
                <div className="adm-signal-question">
                  <div className="adm-ligne-badges">
                    <BadgeStatut statut={s.question.statut} />
                    {estQuestionTest(s.question) && <BadgeTest />}
                    <span className="adm-ligne-theme">{themeParId.get(s.question.theme_id)?.nom}</span>
                  </div>
                  <span className="adm-ligne-texte">{s.question.enonce}</span>
                </div>
              ) : (
                <p className="texte-aide">Question introuvable.</p>
              )}
              <div className="adm-signal-actions">
                <a href={`#/admin/questions/${s.question_id}`} className="bouton bouton-principal bouton-48">
                  Corriger la question
                </a>
                <button className="bouton bouton-secondaire bouton-48" onClick={() => basculer(s)}>
                  {s.traite ? 'Rouvrir' : 'Marquer comme traité'}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  )
}
