const CACHE_NAME = "hnh-tailor-shell-v4";
const CORE_ASSETS = [
  "./index.html",
  "./styles.css?v=3.2",
  "./script.js?v=3.2",
  "./logo-light.jpg",
  "./logo-dark.jpg",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith("hnh-tailor-") && cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

const cacheResponse = async (cache, request, response) => {
  if (!response.ok || response.type === "opaque") return;
  try {
    await cache.put(request, response.clone());
  } catch (error) {
    console.error("HNH Tailor could not update its offline cache:", error);
  }
};

const networkFirst = async (request) => {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request, { cache: "no-cache" });
    await cacheResponse(cache, request, response);
    return response;
  } catch (error) {
    const cachedResponse = await cache.match(request, { ignoreSearch: true });
    if (cachedResponse) return cachedResponse;

    if (request.mode === "navigate") {
      const offlinePage = await cache.match("./index.html");
      if (offlinePage) return offlinePage;
    }

    throw error;
  }
};

const cacheFirst = async (request) => {
  const cache = await caches.open(CACHE_NAME);
  const cachedResponse = await cache.match(request, { ignoreSearch: true });
  if (cachedResponse) return cachedResponse;

  const response = await fetch(request);
  await cacheResponse(cache, request, response);
  return response;
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  const isNetworkFirst = request.mode === "navigate"
    || /\.(html|css|js)$/i.test(requestUrl.pathname);
  event.respondWith(isNetworkFirst ? networkFirst(request) : cacheFirst(request));
});
