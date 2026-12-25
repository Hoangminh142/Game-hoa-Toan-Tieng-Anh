// Lưu sẵn toàn bộ ứng dụng để chơi được khi mất mạng. Đổi VERSION mỗi khi sửa tệp.
const VERSION = 'dao-nho-6';
importScripts('content.js');
const C = self.Content;
const IMGS = [...new Set([...JSON.stringify(C.ITEMS.map(i => i.make(1))).matchAll(/img\/(\w+)\.svg/g)].map(m => m[1]).concat(['1f98a', '1f430', '1f981', '1f431', '1f43c', '1f438', '1f43b', '1f42f', '1f980', '1f986', '1f422', '1f41f']))].map(c => `img/${c}.svg`);
const FILES = ['./', 'index.html', 'style.css', 'three.min.js', 'animals3d.js', 'world.js', 'content.js', 'engine.js', 'app.js', 'manifest.webmanifest', 'logo.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'fonts/baloo-2-latin-wght-normal.woff2', 'fonts/baloo-2-vietnamese-wght-normal.woff2', ...IMGS];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dao-nho-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
