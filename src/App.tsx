// Page d'accueil provisoire : elle confirme que le projet démarre.
// Les vrais écrans (Accueil, Cours, Examens, Progrès) arrivent à l'étape 2.
function App() {
  return (
    <main className="page">
      <header className="marque">
        <img src="/logo-horizon.svg" width="30" height="30" alt="Logo Balisa" />
        <span className="nom">BALISA</span>
      </header>
      <div className="carte">
        <h1>Prépa permis bateau</h1>
        <p>Le projet est bien installé. Les écrans arrivent à l'étape suivante.</p>
      </div>
    </main>
  )
}

export default App
