// Lưu sẵn toàn bộ ứng dụng để chơi được khi mất mạng. Đổi VERSION mỗi khi sửa tệp.
const VERSION = 'dao-nho-1';
importScripts('content.js');
const C = self.Content;
const IMGS = [...new Set([...C.ITEMS.filter(i => i.img).map(i => i.img), ...C.FRIENDS, ...C.AVATARS, '2b50'])].map(c => `img/${c}.svg`);
const FILES = ['./', 'index.html', 'style.css', 'content.js', 'engine.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'fonts/baloo-2-latin-wght-normal.woff2', 'fonts/baloo-2-vietnamese-wght-normal.woff2', ...IMGS];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dao-nho-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
