// 인터넷 없이도 앱이 열리게 해 주는 파일 (서비스 워커)
// 앱을 고쳐서 다시 올릴 때는 아래 버전 숫자만 하나 올리면 모든 폰이 새 버전을 받아요.
const VERSION = 'v1';
const CACHE = 'workout-log-' + VERSION;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];

// 설치될 때: 앱 파일을 폰에 저장
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

// 새 버전이 켜질 때: 예전 버전 파일 지우기
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('workout-log-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 파일 요청: 저장된 게 있으면 바로 보여 주고, 인터넷이 되면 뒤에서 새 파일로 바꿔 둠
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const ok = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!ok) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: url.origin === location.origin });
    const net = fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
