// Service worker de Balisa : garde une copie de l'app pour qu'elle s'ouvre
// même avec un mauvais réseau. Version « réseau d'abord » : on prend toujours
// la version en ligne si possible, la copie ne sert qu'en secours.
const CACHE = 'balisa-app-v1'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((noms) => Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const requete = event.request
  const adresse = new URL(requete.url)
  if (requete.method !== 'GET' || adresse.origin !== self.location.origin) return
  // Retour du lien de connexion (?code=…) : jamais mis en cache
  if (adresse.search) return

  event.respondWith(
    fetch(requete)
      .then((reponse) => {
        if (reponse.ok) {
          const copie = reponse.clone()
          caches.open(CACHE).then((cache) => cache.put(requete, copie))
        }
        return reponse
      })
      .catch(() =>
        caches.match(requete).then((r) => r || (requete.mode === 'navigate' ? caches.match('./') : undefined)),
      ),
  )
})
