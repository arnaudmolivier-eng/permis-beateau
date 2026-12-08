import { useState, type ChangeEvent } from 'react'
import { analyserCsv, COLONNES_CSV, MODELE_CSV, type Analyse } from './csv'
import { chargerQuestionsAdmin, importerQuestions, messageErreur, type NouvelleQuestion, type ThemeAdmin } from './donnees'

// Lit un fichier en UTF-8, ou en Windows-1252 s'il vient d'un vieil Excel (accents cassés sinon)
async function lireFichier(fichier: File): Promise<string> {
  const octets = await fichier.arrayBuffer()
  const utf8 = new TextDecoder('utf-8').decode(octets)
  return utf8.includes(String.fromCharCode(0xfffd)) ? new TextDecoder('windows-1252').decode(octets) : utf8
}

function telechargerModele() {
  // Le caractère invisible « BOM » au début aide Excel à lire les accents
  const blob = new Blob([String.fromCharCode(0xfeff) + MODELE_CSV], { type: 'text/csv;charset=utf-8' })
  const lien = document.createElement('a')
  lien.href = URL.createObjectURL(blob)
  lien.download = 'modele-questions-balisa.csv'
  lien.click()
  setTimeout(() => URL.revokeObjectURL(lien.href), 1000)
}

export function ImportCsv({ themes }: { themes: ThemeAdmin[] }) {
  const [texte, setTexte] = useState('')
  const [nomFichier, setNomFichier] = useState<string | null>(null)
  const [analyse, setAnalyse] = useState<Analyse | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [etat, setEtat] = useState<'saisie' | 'analyse' | 'import' | 'fini'>('saisie')
  const [faites, setFaites] = useState(0)
  const [importees, setImportees] = useState(0)

  async function choisirFichier(e: ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0]
    if (!fichier) return
    setTexte(await lireFichier(fichier))
    setNomFichier(fichier.name)
    setAnalyse(null)
    setEtat('saisie')
  }

  async function analyser() {
    setErreur(null)
    setEtat('analyse')
    try {
      // On relit les questions existantes pour repérer les doublons
      const existantes = await chargerQuestionsAdmin()
      setAnalyse(analyserCsv(texte, themes, existantes))
    } catch (e) {
      setErreur(messageErreur(e))
    }
    setEtat('saisie')
  }

  const valides = (analyse?.lignes ?? []).filter((l) => l.question && !l.doublon)
  const enErreur = (analyse?.lignes ?? []).filter((l) => l.erreurs.length)
  const doublons = (analyse?.lignes ?? []).filter((l) => l.doublon)

  async function importer() {
    setErreur(null)
    setEtat('import')
    setFaites(0)
    try {
      await importerQuestions(
        valides.map((l) => l.question as NouvelleQuestion),
        setFaites,
      )
      setImportees(valides.length)
      setEtat('fini')
      setAnalyse(null)
      setTexte('')
      setNomFichier(null)
    } catch (e) {
      setErreur(`${messageErreur(e)} Les ${faites} premières questions ont peut-être été importées : relance l'analyse, les doublons seront ignorés.`)
      setEtat('saisie')
    }
  }

  return (
    <>
      <section className="adm-barre-titre">
        <h1 className="titre-ecran">Import CSV</h1>
      </section>

      {etat === 'fini' && (
        <p className="adm-annonce">
          {importees} question{importees > 1 ? 's' : ''} importée{importees > 1 ? 's' : ''}.{' '}
          <a href="#/admin/questions" className="lien-souligne">
            Voir les questions
          </a>
        </p>
      )}

      <section className="carte-blanche">
        <strong className="carte-titre">1. Prépare ton fichier</strong>
        <p className="texte-aide">
          Une question par ligne, avec ces colonnes dans la première ligne :{' '}
          <code className="adm-code">{COLONNES_CSV.join(', ')}</code>. La colonne <strong>theme</strong> contient le code
          du thème ({themes
            .filter((t) => t.permis_id === 'fluvial')
            .map((t) => t.slug)
            .join(', ')}
          ), <strong>bonne_reponse</strong> une lettre A à D, <strong>statut</strong> brouillon, relu ou publie (vide =
          brouillon). Le séparateur peut être la virgule ou le point-virgule.
        </p>
        <button type="button" className="bouton bouton-secondaire bouton-48" onClick={telechargerModele}>
          Télécharger le modèle
        </button>
      </section>

      <section className="carte-blanche">
        <strong className="carte-titre">2. Choisis le fichier</strong>
        <label className="bouton bouton-secondaire bouton-48 adm-fichier">
          {nomFichier ?? 'Choisir un fichier .csv'}
          <input type="file" accept=".csv,text/csv" onChange={choisirFichier} />
        </label>
        <details className="adm-aide">
          <summary>Ou colle directement le contenu</summary>
          <textarea
            className="champ-saisie champ-zone adm-contenu"
            rows={8}
            value={texte}
            onChange={(e) => {
              setTexte(e.target.value)
              setNomFichier(null)
              setAnalyse(null)
            }}
          />
        </details>
        <button
          type="button"
          className="bouton bouton-principal"
          onClick={analyser}
          disabled={!texte.trim() || etat !== 'saisie'}
        >
          {etat === 'analyse' ? 'Vérification…' : 'Vérifier le fichier'}
        </button>
      </section>

      {erreur && <p className="message-erreur message-marge">{erreur}</p>}

      {analyse && (
        <section className="carte-blanche">
          <strong className="carte-titre">3. Résultat de la vérification</strong>
          {analyse.colonnesManquantes.length > 0 ? (
            <p className="message-erreur">
              Colonnes manquantes dans la première ligne : {analyse.colonnesManquantes.join(', ')}.
            </p>
          ) : (
            <>
              <ul className="adm-bilan">
                <li>
                  <strong>{valides.length}</strong> question{valides.length > 1 ? 's' : ''} prête
                  {valides.length > 1 ? 's' : ''} à importer
                </li>
                {doublons.length > 0 && (
                  <li>
                    <strong>{doublons.length}</strong> déjà présente{doublons.length > 1 ? 's' : ''} (même thème, même
                    énoncé) : ignorée{doublons.length > 1 ? 's' : ''}
                  </li>
                )}
                {enErreur.length > 0 && (
                  <li className="adm-bilan-erreur">
                    <strong>{enErreur.length}</strong> ligne{enErreur.length > 1 ? 's' : ''} avec une erreur :
                    ignorée{enErreur.length > 1 ? 's' : ''} (corrige le fichier puis recommence)
                  </li>
                )}
              </ul>

              {enErreur.length > 0 && (
                <div className="adm-erreurs-csv">
                  {enErreur.slice(0, 50).map((l) => (
                    <div key={l.numero} className="adm-erreur-csv">
                      <strong>Ligne {l.numero} : {l.apercu.slice(0, 80)}</strong>
                      <span>{l.erreurs.join(' · ')}</span>
                    </div>
                  ))}
                  {enErreur.length > 50 && <p className="texte-aide">… et {enErreur.length - 50} autres.</p>}
                </div>
              )}

              <button
                type="button"
                className="bouton bouton-principal"
                onClick={importer}
                disabled={!valides.length || etat !== 'saisie'}
              >
                {etat === 'import'
                  ? `Import en cours… ${faites} / ${valides.length}`
                  : `Importer ${valides.length} question${valides.length > 1 ? 's' : ''}`}
              </button>
            </>
          )}
        </section>
      )}
    </>
  )
}
