// « Nettoyeur » : jusqu'en décembre 2026, l'app était publiée à la racine de balisa.app
// et installait ici un service worker. L'app vit désormais dans /app/ (avec son propre
// service worker). Ce fichier remplace l'ancien : il efface son cache et se désinstalle,
// pour que le site vitrine soit toujours servi à jour.
self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((noms) => Promise.all(noms.filter((n) => n === 'balisa-v1' || n === 'balisa-v2').map((n) => caches.delete(n))))
      .then(() => self.registration.unregister()),
  )
})
