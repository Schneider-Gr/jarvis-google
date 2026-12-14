// Service worker mínimo: só para o Chrome oferecer a instalação. Nada é guardado em cache (o app é só rede privada).
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})
