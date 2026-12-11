const scope = self.registration.scope
const cachePrefix = `treasurepleasure-${scope}-`
// Bump the version when deploying changes to the precached files.
const cacheName = `${cachePrefix}v3`
const homePage = new URL("index.html", scope).href
const offlinePage = new URL("offline.html", scope).href

const staticFiles = new Set([
    "index.html",
    "app.html",
    "offline.html",
    "manifest.json",
    "favicon.ico",
    "icons/treasurepleasure.svg",
    "icons/treasurepleasure-192.png",
    "icons/treasurepleasure-512.png",
    "css/style.css",
    "css/app.css",
    "js/pwa.js",
    "js/app.js",
    "js/SessionService.js",
    "js/SyntheticSessionService.js",
    "js/qrScanner.js",
    "js/api/TreasureHuntApi.js",
    "js/hunt/ActiveHunt.js",
    "js/hunt/AnswerResponse.js",
    "js/hunt/AvailableHunt.js",
    "js/hunt/Question.js",
    "js/hunt/ScoreResponse.js",
    "js/hunt/SkipResponse.js",
    "js/utils/http.js",
    "js/vendor/jsQR-1.4.0.js"
].map(path => new URL(path, scope).href))

self.addEventListener("install", event => {
    const requests = Array.from(staticFiles, url => new Request(url, { cache: "reload" }))
    event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)))
})

self.addEventListener("activate", event => {
    event.waitUntil(caches.keys().then(names => {
        const oldCaches = names.filter(name => name.startsWith(cachePrefix) && name !== cacheName)
        return Promise.all(oldCaches.map(name => caches.delete(name)))
    }).then(() => self.clients.claim()))
})

self.addEventListener("fetch", event => {
    const { request } = event
    // Keep game data and other requests outside this project's static cache.
    if (request.method !== "GET" || request.cache === "no-store" || !request.url.startsWith(scope)) {
        return
    }

    const isNavigation = request.mode === "navigate"
    if (isNavigation || staticFiles.has(request.url)) {
        event.respondWith(fetchWithOfflineFallback(request, isNavigation))
    }
})

async function fetchWithOfflineFallback(request, isNavigation) {
    try {
        return await fetch(request)
    } catch {
        const cache = await caches.open(cacheName)
        const url = new URL(request.url)
        if (isNavigation) {
            url.search = ""
        }
        const cached = await cache.match(url.href === scope ? homePage : url.href)
        if (cached) {
            return cached
        }
        return (isNavigation ? await cache.match(offlinePage) : null) ?? Response.error()
    }
}
