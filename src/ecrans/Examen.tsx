import { useEffect, useState } from 'react'
import { IconeChrono, IconeFermer, IconeHautParleur } from '../composants/Icones'
import { permisActif, questionsExemple, themes } from '../donnees/exemple'

// Écran question. Pour l'instant, correction immédiate (mode entraînement)
// sur quelques questions d'exemple. Le vrai moteur d'examen arrive à l'étape 5.
export function Examen() {
  const questions = questionsExemple
  const [numero, setNumero] = useState(0)
  const [choix, setChoix] = useState<number | null>(null)
  const [valide, setValide] = useState(false)
  const [fautes, setFautes] = useState(0)
  const [secondes, setSecondes] = useState(0)

  useEffect(() => {
    const minuteur = setInterval(() => setSecondes((s) => s + 1), 1000)
    return () => clearInterval(minuteur)
  }, [])

  const q = questions[numero]
  const theme = themes.find((t) => t.id === q.themeId)
  const derniere = numero === questions.length - 1
  const correct = choix === q.bonneReponse

  function suivante() {
    if (derniere) {
      window.location.hash = '#/progres'
      return
    }
    setNumero(numero + 1)
    setChoix(null)
    setValide(false)
  }

  function valider() {
    if (valide) return suivante()
    if (choix === null) return
    setValide(true)
    if (choix !== q.bonneReponse) setFautes(fautes + 1)
  }

  function etatReponse(i: number) {
    if (valide && i === q.bonneReponse) return 'reponse bonne'
    if (valide && i === choix) return 'reponse fausse'
    if (!valide && i === choix) return 'reponse choisie'
    return 'reponse'
  }

  const mm = String(Math.floor(secondes / 60)).padStart(2, '0')
  const ss = String(secondes % 60).padStart(2, '0')

  return (
    <div className="ecran">
      <header className="entete-examen">
        <div className="entete-examen-ligne">
          <a href="#/" className="bouton-carre" aria-label="Quitter l'examen">
            <IconeFermer />
          </a>
          <span className="numero-question">
            Question {numero + 1} / {questions.length}
          </span>
          <span className="chrono">
            <IconeChrono taille={16} aiguille={false} />
            {mm}:{ss}
          </span>
        </div>
        <div className="piste piste-examen">
          <div className="barre" style={{ width: `${((numero + 1) / questions.length) * 100}%` }} />
        </div>
        <div className="entete-examen-infos">
          <span>Thème : {theme?.nom}</span>
          <span>
            Fautes :{' '}
            <strong className="fautes">
              {fautes} / {permisActif.fautesMax}
            </strong>
          </span>
        </div>
      </header>

      <section className="carte-question">
        <div className="illustration">
          <IconeHautParleur />
          <span className="illustration-texte">{q.illustration}</span>
        </div>
        <h1 className="enonce">{q.enonce}</h1>
      </section>

      <section className="reponses" aria-label="Réponses">
        {q.reponses.map((texte, i) => (
          <button
            key={i}
            className={etatReponse(i)}
            onClick={() => !valide && setChoix(i)}
            aria-pressed={choix === i}
          >
            <span className="lettre">{'ABCD'[i]}</span>
            <span className="reponse-texte">{texte}</span>
          </button>
        ))}
      </section>

      {valide && (
        <section className={correct ? 'correction correction-bonne' : 'correction correction-fausse'}>
          <strong className="correction-titre">{correct ? 'Bonne réponse' : 'Mauvaise réponse'}</strong>
          <p className="correction-texte">{q.explication}</p>
        </section>
      )}

      <div className="espace espace-min" />
      <footer className="pied-examen">
        <button className="bouton bouton-secondaire bouton-passer" onClick={suivante}>
          Passer
        </button>
        <button
          className="bouton bouton-principal bouton-valider"
          onClick={valider}
          disabled={choix === null && !valide}
        >
          {valide ? (derniere ? 'Voir ma progression' : 'Question suivante') : 'Valider'}
        </button>
      </footer>
    </div>
  )
}
