const CACHE_NAME = 'campfire-tales-v2';

const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/art/animal_fox.svg',
  '/art/animal_shiba.svg',
  '/art/animal_capybara.svg',
  '/art/animal_owl.svg',
  '/art/animal_bear.svg',
  '/art/animal_bunny.svg',
  '/art/animal_cat.svg',
  '/art/animal_frog.svg',
  '/art/animal_poodle.svg',
  '/art/animal_hamster.svg',
  '/art/animal_mouse.svg',
  '/art/animal_pig.svg',
  '/art/animal_cow.svg',
  '/art/animal_sheep.svg',
  '/art/animal_goat.svg',
  '/art/animal_horse.svg',
  '/art/animal_rooster.svg',
  '/art/animal_alpaca.svg',
  '/art/animal_deer.svg',
  '/art/animal_raccoon.svg',
  '/art/animal_redpanda.svg',
  '/art/animal_wolf.svg',
  '/art/animal_squirrel.svg',
  '/art/animal_hedgehog.svg',
  '/art/animal_beaver.svg',
  '/art/animal_bat.svg',
  '/art/animal_panda.svg',
  '/art/animal_bee.svg',
  '/art/animal_koala.svg',
  '/art/animal_tiger.svg',
  '/art/animal_lion.svg',
  '/art/animal_elephant.svg',
  '/art/animal_monkey.svg',
  '/art/animal_zebra.svg',
  '/art/animal_giraffe.svg',
  '/art/animal_sloth.svg',
  '/art/animal_hippo.svg',
  '/art/animal_rhino.svg',
  '/art/animal_parrot.svg',
  '/art/animal_dinosaur.svg',
  '/art/animal_otter.svg',
  '/art/animal_walrus.svg',
  '/art/animal_seal.svg',
  '/art/animal_penguin.svg',
  '/art/animal_duck.svg',
  '/art/animal_flamingo.svg',
  '/art/animal_turtle.svg',
  '/art/animal_crocodile.svg',
  '/art/animal_octopus.svg',
  '/art/animal_axolotl.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // App navigation: always fetch fresh index.html with no-cache when online, fallback to cache offline!
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(new Request(request.url, { cache: 'no-cache' }))
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          return response;
        })
        .catch(() => caches.match('/index.html', { ignoreVary: true }))
    );
    return;
  }

  const isFontHost =
    request.url.startsWith('https://fonts.googleapis.com/') ||
    request.url.startsWith('https://fonts.gstatic.com/');
  const shouldCache = (res) =>
    Boolean(res) && (res.status === 200 || (isFontHost && res.type === 'opaque'));

  // Static hashed assets, artwork, icons & fonts: cache-first with background refresh
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cached) => {
      if (cached) {
        if (!isFontHost) {
          fetch(request)
            .then((networkResponse) => {
              if (shouldCache(networkResponse)) {
                const copy = networkResponse.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
              }
            })
            .catch(() => {});
        }
        return cached;
      }

      return fetch(request)
        .then((networkResponse) => {
          if (shouldCache(networkResponse)) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() =>
          request.destination === 'style'
            ? new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } })
            : new Response('', { status: 503, statusText: 'Offline' })
        );
    })
  );
});
