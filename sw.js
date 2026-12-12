// 폰뷰어 웹 푸시 서비스워커 (2026-12-12 구축)
// 푸시 본문은 "새 알람" 일반 문구만 받는다 (MES 상세 없음).
// 탭하면 payload의 url(뷰어 페이지)을 연다.
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(clients.claim()); });

self.addEventListener('push', function (e) {
  var data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) { data = {}; }
  var title = data.title || '새 알람';
  var options = {
    body: data.body || '폰뷰어에서 확인하세요',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: data.tag || 'mes-push',
    data: { url: data.url || 'index.html' }
  };
  e.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var target = (e.notification.data && e.notification.data.url) || 'index.html';
  var url = new URL(target, self.registration.scope).href;
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (list) {
        for (var i = 0; i < list.length; i++) {
          if ('navigate' in list[i] && 'focus' in list[i]) {
            return list[i].navigate(url).then(function (c) { return c && c.focus(); });
          }
        }
        return clients.openWindow(url);
      })
  );
});
