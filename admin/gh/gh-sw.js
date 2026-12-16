/* 後台已搬到 admin/，這個舊的圖片 service worker 自己移除 */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()));
