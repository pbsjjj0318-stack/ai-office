/* AI 오피스 — 서비스워커
 *
 *  ▸ 새 내용을 배포할 때는 아래 CACHE 의 v1 숫자를 하나 올려 주세요.
 *    (올리지 않아도 네트워크 우선이라 온라인에서는 항상 최신이 보입니다.)
 *
 *  캐시 전략
 *    - html·js·css·manifest : 네트워크 우선 → 실패하면 캐시(오프라인)
 *    - data/log.json        : 네트워크 우선 → 실패하면 캐시(오프라인)
 *    - 이미지(아이콘·사진)   : 캐시 우선 + 뒤에서 갱신(stale-while-revalidate)
 *  무엇이든 온라인일 때는 새 파일을 그대로 받아 쓰므로,
 *  캐시 때문에 화면이 안 바뀌는 일은 없습니다.
 */
var CACHE = 'ai-office-v6';

var SHELL = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'manifest.webmanifest',
  'assets/office-empty.jpg',
  'assets/char-bear.png',
  'assets/char-fox.png',
  'assets/char-raccoon.png',
  'assets/char-rabbit.png',
  'assets/char-dog.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'data/log.json'
];

var OFFLINE_HTML = '<!doctype html><html lang="ko"><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>AI 오피스</title>' +
  '<body style="margin:0;min-height:100vh;display:grid;place-items:center;' +
  'background:#fdf1f5;color:#5b4450;font-family:sans-serif;text-align:center;padding:24px">' +
  '<div><p style="font-size:40px;margin:0">🐰</p>' +
  '<p style="font-weight:700;margin:10px 0 6px">지금은 오프라인이에요</p>' +
  '<p style="font-size:14px;color:#8d7480;margin:0">인터넷에 연결한 뒤 다시 열어 주세요.</p></div></body></html>';

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    var c = await caches.open(CACHE);
    // 하나씩 담아서, 없는 파일이 있어도 설치 자체는 끝나게 합니다.
    await Promise.all(SHELL.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  var url, scope;
  try {
    url = new URL(req.url);
    scope = new URL(self.registration.scope).pathname;   // '/ai-office/' (로컬에선 '/')
  } catch (err) { return; }
  if (url.origin !== self.location.origin) return;      // 다른 곳(외부) 요청은 그대로
  if (url.pathname.indexOf(scope) !== 0) return;        // 이 앱 밖의 경로는 건드리지 않음

  // 아이콘·사진: 캐시 먼저 보여 주고, 뒤에서 새것으로 바꿔 둡니다.
  if (/\.(png|jpe?g|webp|svg|ico)$/i.test(url.pathname)) {
    e.respondWith((async function () {
      var c = await caches.open(CACHE);
      var hit = await c.match(req, { ignoreSearch: true });
      var net = fetch(req).then(function (res) {
        if (res && res.ok) c.put(req, res.clone()).catch(function () {});
        return res;
      }).catch(function () { return null; });
      return hit || (await net) || new Response('', { status: 504 });
    })());
    return;
  }

  // 그 밖(html·js·css·manifest·log.json): 네트워크 우선, 실패하면 캐시.
  e.respondWith((async function () {
    var c = await caches.open(CACHE);
    try {
      var res = await fetch(req, { cache: 'no-store' });
      if (res && res.ok) {
        var copy = res.clone();
        c.put(req, copy).catch(function () {});
      }
      return res;
    } catch (err) {
      var hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        var idx = await c.match('index.html', { ignoreSearch: true });
        if (idx) return idx;
        return new Response(OFFLINE_HTML, {
          status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      }
      return new Response('', { status: 504 });
    }
  })());
});
