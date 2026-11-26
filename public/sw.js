const CACHE = "rj-lab-shell-v1"
const SHELL = ["/manifest.json", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/apple-touch-icon.png"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== "GET") return
  if (url.origin !== self.location.origin) return
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/portal") ||
    url.pathname.startsWith("/login")
  ) {
    return
  }
  if (!SHELL.includes(url.pathname)) return
  event.respondWith(caches.match(event.request).then((hit) => hit || fetch(event.request)))
})
