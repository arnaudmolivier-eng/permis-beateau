import { useState, type ChangeEvent } from 'react'
import { analyserCsv, COLONNES_CSV, MODELE_CSV, type Analyse } from './csv'
import {
  chargerQuestionsAdmin,
  deposerImage,
  importerQuestions,
  listerImages,
  messageErreur,
  type NouvelleQuestion,
  type ThemeAdmin,
} from './donnees'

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

// Dossiers du stockage cités par la colonne image (ex. « signalisation » pour signalisation/A1.png)
function dossiersImages(texte: string, themes: ThemeAdmin[]) {
  const analyse = analyserCsv(texte, themes, [])
  return [
    ...new Set(
      analyse.lignes
        .map((l) => l.question?.image_url ?? '')
        .filter((c) => c && !/^https:\/\//i.test(c))
        .map((c) => c.split('/').slice(0, -1).join('/')),
    ),
  ]
}

// Dépôt des images dans le stockage Supabase (bucket « questions »)
function DepotImages({ themes }: { themes: ThemeAdmin[] }) {
  const [dossier, setDossier] = useState('signalisation')
  const [fichiers, setFichiers] = useState<File[]>([])
  const [faites, setFaites] = useState(0)
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'fini'>('saisie')
  const [echecs, setEchecs] = useState<string[]>([])
  const [erreur, setErreur] = useState<string | null>(null)

  const dossierPropre = dossier.trim().replace(/^\/+|\/+$/g, '')
  const dossierValide = /^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(dossierPropre)

  async function envoyer() {
    setErreur(null)
    setEchecs([])
    setFaites(0)
    setEtat('envoi')
    const rates: string[] = []
    for (let i = 0; i < fichiers.length; i++) {
      const f = fichiers[i]
      try {
        await deposerImage(`${dossierPropre}/${f.name}`, f)
      } catch (e) {
        rates.push(`${f.name} : ${messageErreur(e)}`)
        // Stockage absent ou droits refusés : inutile d'essayer les suivantes
        if (i === 0 && /stockage|administrateur/.test(rates[0])) {
          setErreur(messageErreur(e))
          setEtat('saisie')
          return
        }
      }
      setFaites(i + 1)
    }
    setEchecs(rates)
    setEtat('fini')
  }

  return (
    <section className="carte-blanche">
      <strong className="carte-titre">2. Déposez les images (si les questions en ont)</strong>
      <p className="texte-aide">
        La colonne <strong>image</strong> contient le chemin de l'image, par exemple{' '}
        <code className="adm-code">signalisation/A1.png</code> : le dossier, puis le nom exact du fichier. Choisissez le
        dossier, puis sélectionnez toutes les images d'un coup (Ctrl+A ou Cmd+A dans la fenêtre de choix). Une image
        déjà déposée avec le même nom est remplacée.
      </p>
      <label className="champ">
        <span className="champ-libelle">Dossier de destination</span>
        <input
          className="champ-saisie"
          value={dossier}
          onChange={(e) => setDossier(e.target.value)}
          list="dossiers-themes"
        />
        <datalist id="dossiers-themes">
          {themes.map((t) => (
            <option key={t.id} value={t.slug} />
          ))}
        </datalist>
      </label>
      <label className="bouton bouton-secondaire bouton-48 adm-fichier">
        {fichiers.length ? `${fichiers.length} image${fichiers.length > 1 ? 's' : ''} choisie${fichiers.length > 1 ? 's' : ''}` : 'Choisir les images'}
        <input
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={(e) => {
            setFichiers(Array.from(e.target.files ?? []))
            setEtat('saisie')
          }}
        />
      </label>
      {!dossierValide && <p className="message-erreur">Dossier : lettres, chiffres, tirets, sans espace ni accent.</p>}
      <button
        type="button"
        className="bouton bouton-principal"
        onClick={envoyer}
        disabled={!fichiers.length || !dossierValide || etat === 'envoi'}
      >
        {etat === 'envoi'
          ? `Envoi en cours… ${faites} / ${fichiers.length}`
          : `Déposer ${fichiers.length || ''} image${fichiers.length > 1 ? 's' : ''} dans « ${dossierPropre} »`}
      </button>
      {erreur && <p className="message-erreur">{erreur}</p>}
      {etat === 'fini' && (
        <p className={echecs.length ? 'message-erreur' : 'texte-aide'}>
          {faites - echecs.length} image{faites - echecs.length > 1 ? 's' : ''} déposée
          {faites - echecs.length > 1 ? 's' : ''}.{echecs.length > 0 && ` Échecs : ${echecs.join(' · ')}`}
        </p>
      )}
    </section>
  )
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
      // On vérifie aussi que les images citées sont bien déposées
      let deposees: Set<string> | null = null
      const dossiers = dossiersImages(texte, themes)
      if (dossiers.length) {
        try {
          deposees = await listerImages(dossiers)
        } catch (e) {
          setErreur(`Impossible de vérifier les images : ${messageErreur(e)}`)
        }
      }
      setAnalyse(analyserCsv(texte, themes, existantes, deposees))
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
      setErreur(`${messageErreur(e)} Les ${faites} premières questions ont peut-être été importées : relancez l'analyse, les doublons seront ignorés.`)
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
        <strong className="carte-titre">1. Préparez votre fichier</strong>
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

      <DepotImages themes={themes} />

      <section className="carte-blanche">
        <strong className="carte-titre">3. Choisissez le fichier</strong>
        <label className="bouton bouton-secondaire bouton-48 adm-fichier">
          {nomFichier ?? 'Choisir un fichier .csv'}
          <input type="file" accept=".csv,text/csv" onChange={choisirFichier} />
        </label>
        <details className="adm-aide">
          <summary>Ou collez directement le contenu</summary>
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
          <strong className="carte-titre">4. Résultat de la vérification</strong>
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
                    énoncé, même image) : ignorée{doublons.length > 1 ? 's' : ''}
                  </li>
                )}
                {enErreur.length > 0 && (
                  <li className="adm-bilan-erreur">
                    <strong>{enErreur.length}</strong> ligne{enErreur.length > 1 ? 's' : ''} avec une erreur :
                    ignorée{enErreur.length > 1 ? 's' : ''} (corrigez le fichier puis recommencez)
                  </li>
                )}
              </ul>

              {analyse.imagesManquantes.length > 0 && (
                <p className="message-erreur">
                  {analyse.imagesManquantes.length} image{analyse.imagesManquantes.length > 1 ? 's' : ''} pas encore
                  déposée{analyse.imagesManquantes.length > 1 ? 's' : ''} (étape 2) : {analyse.imagesManquantes.slice(0, 20).join(', ')}
                  {analyse.imagesManquantes.length > 20 && '…'}. Les questions concernées s'afficheraient sans image.
                </p>
              )}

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
