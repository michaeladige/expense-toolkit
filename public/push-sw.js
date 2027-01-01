/**
 * Push handling, pulled into the generated service worker (`importScripts` in
 * vite.config.ts). Runs with the app closed. Messages are data-only, sent by
 * notifier/send.ts, so this is the single place they get displayed.
 */
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data.json().data ?? {};
  } catch {
    // Not ours. Browsers still require something to be shown for every push.
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "Expense Toolkit", {
      body: data.body,
      tag: data.tag,
      icon: "pwa-192x192.png",
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const open = windows.find((c) => c.url.startsWith(self.registration.scope));
      if (open) await open.focus();
      else await self.clients.openWindow(self.registration.scope);
    })()
  );
});
