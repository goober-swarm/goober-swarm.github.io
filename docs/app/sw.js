// Keeps the app's own files, so that it opens without a network. It never sees tasks or conversations: those don't
// come over HTTP. scripts/build_phone_app.py fills in the two lines below.
const VERSION = 'dfdbcb29df82';
const FILES = {
 "app.css": "sha256-rJvkkWv3du2dfdz3hEEUN8rmQYNolNrJ4webGB2OzgI=",
 "app.js": "sha256-X5nfDD7mm0d3HVdZqhacxs1R0xM0XLfgQgb4JDptRww=",
 "corvax.js": "sha256-qYvRK3/nTVXyyKp7zEBgv0aoQUfGLOt0p9T8O2p2fBY=",
 "device.js": "sha256-i3f4PVshFSSYINp7K1JRlTpcHkG4Fv2Mc0z1095aB44=",
 "index.html": "sha256-HyYifn0lRdNtecal/L0UdadyBoaiEGjkHaT5Jgmw0zc=",
 "manifest.webmanifest": "sha256-2ZQLZ4LBlnr+2MaznuD/E7I4OYOlFNeslfOjM779R30=",
 "sample.js": "sha256-wuRJDsp/Plxm7Crbqd/fdCD6jdChf9BEwpxbH5a2jT8=",
 "screens.css": "sha256-lcbdZGLjOkImB0ZOMZ8lxGd7QhrsaA5KoJDa+k0HRmE=",
 "screens.js": "sha256-gXevBNpEEZEeVV0RYlBYYYn/6FGlCtP7wkTPmTxlyYI=",
 "icons/apple-touch-icon.png": "sha256-jazpJ14BGmYf4iMLTpjUIQqea3f5mbtFkeRirVkz6iE=",
 "icons/favicon-16.png": "sha256-N99rNgnbaxJ3KjfCGEQ8Nx/wwL/CVX2XVjKyMTd3OPA=",
 "icons/favicon-32.png": "sha256-QWlIfLvI7dzXHT1Tjbk0Rkjb32lYmopGhniHldUE5QY=",
 "icons/favicon-48.png": "sha256-gMH/bIS/CLu5R3WCfY+oHFA0EmSE2vLT3bMaHw3prLg=",
 "icons/favicon.ico": "sha256-Ld5CYbJ8udljOaLounPjuX5X/arfauT4TTA4di/APyY=",
 "icons/icon-192.png": "sha256-xKTSRgHTHWJQXV5ptQUtj5TWFKr9FIcSYQXnPIiBkdI=",
 "icons/icon-512.png": "sha256-Axby9AGF4EIZXjSa/o7S6O7fr/gJxN2wDosNb0sGySM=",
 "icons/icon-maskable-192.png": "sha256-0D3+AI+r3hal9r2pxw5WsFzu+bu8DuQMiN9t3ZZnSn4=",
 "icons/icon-maskable-512.png": "sha256-AXu74ks6fTPXGGS7J6BsLgfAswutywCu1Be4llv3FIk=",
 "icons/icon-monochrome-512.png": "sha256-sE8dpvpDP9AR2t6DbER081bUwQTLCTUag1n90G8lurk=",
 "logo-light.png": "sha256-N/Yg7G7bfpn+AYxtfqqk93eYUH5h9rvCR0GvgfPQfig=",
 "logo-light-animated-256.avif": "sha256-ftI8ZuBbIfSFdPit/cugMUPBbNM/pdj9P912wteJVxk=",
 "logo-light-animated-256.webp": "sha256-xOtjQ20iwM93nq62cz592ON+96OoanIVgootcZaqXp0=",
 "logo-dark.png": "sha256-pLr8OPBSrAuNXLfGh/nkPAgfU1QrPYd3TsfIIHDwi70=",
 "logo-dark-animated-256.avif": "sha256-JjfejL/wrS9nzEmueWMeZj+VGAG44u2xgI1wO0kTrwc=",
 "logo-dark-animated-256.webp": "sha256-9vpR+kICu1Vbn4mW5kudK0O6YDwfZJjZRR7ViKFwH8Y="
};   // name → sha256, so that a half-published version is never installed

const HOME = new URL('./', self.location).href;
async function keep(cache, name) {
  const r = await fetch(new Request(HOME + name, {cache:'reload', integrity:FILES[name]}));
  if (!r.ok) throw new Error(name + ': ' + r.status);
  await cache.put(HOME + name, r.clone()); return r;
}
// The logos are large, and a device shows only one or two of them: each is kept when it is first shown.
self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open('goober-app-' + VERSION);
  await Promise.all(Object.keys(FILES).filter(name => !name.startsWith('logo-')).map(name => keep(cache, name)));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('goober-app-') && k !== 'goober-app-' + VERSION) await caches.delete(k);
  await self.clients.claim();
})()));
// The first visit shows its logo before this worker is in charge, so the page names it afterwards.
self.addEventListener('message', e => {
  if (typeof e.data === 'string' && e.data.startsWith('logo-') && e.data in FILES)
    e.waitUntil(caches.open('goober-app-' + VERSION).then(async c => { if (!await c.match(HOME + e.data)) await keep(c, e.data); }).catch(() => {}));
});
self.addEventListener('fetch', e => {
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !url.startsWith(HOME)) return;
  const name = url === HOME ? 'index.html' : url.slice(HOME.length);
  if (name in FILES) e.respondWith(caches.open('goober-app-' + VERSION).then(async c => await c.match(HOME + name) || keep(c, name)).catch(() => fetch(e.request)));
});
