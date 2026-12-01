const BADGE = "badge-count";
async function bumpBadge() {
  const c = await caches.open(BADGE), r = await c.match("n");
  const n = (r ? +(await r.text()) : 0) + 1;
  await c.put("n", new Response(String(n)));
  if (self.navigator.setAppBadge) await self.navigator.setAppBadge(n);
}
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || "שבצ״ק", {
      body: d.body || "", lang: "he", dir: "rtl", icon: "icon-192.png", tag: "board", renotify: true,
    }),
    bumpBadge().catch(() => {}),
  ]));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => x.url.startsWith(self.registration.scope));
    return c ? c.focus() : self.clients.openWindow("./");
  }));
});
