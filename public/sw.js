// 이전 버전 앱이 설치한 오프라인 캐시(서비스 워커)를 지우는 파일입니다.
// 브라우저가 예전 서비스 워커의 업데이트를 확인할 때 이 파일을 받아 실행하고,
// 저장된 캐시를 모두 지운 뒤 스스로 등록을 해제하고 화면을 새로 불러옵니다.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      for (const client of clients) client.navigate(client.url);
    })()
  );
});
