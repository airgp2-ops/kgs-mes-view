// 폰뷰어 웹 푸시 서비스워커 (2026-12-12 구축)
// 푸시는 제목(알람 종류)만 표시하고 본문 문구는 없다
// (2026-12-14 사용자 지시, MES 상세 없음).
// 탭하면 payload의 url을 연다. url 해시는 해당 카드·셀
// 앵커(키 해시)라 탭하면 그 위치로 바로 간다
// (2027-01-02 사용자 지시, MES 상세는 payload에 없음).
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(clients.claim()); });

self.addEventListener('push', function (e) {
  var data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) { data = {}; }
  var title = data.title || '새 알람';
  var options = {
    body: data.body || '',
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
            // 이미 열려 있는 창이면 그 창을 해당 위치
            // url(해시 앵커 포함)로 이동시키고, 이동이
            // 실패하면 새 창으로 연다.
            return list[i].navigate(url)
              .then(function (c) { return c && c.focus(); })
              .catch(function () { return clients.openWindow(url); });
          }
        }
        return clients.openWindow(url);
      })
  );
});
