// Notifications du café sur le téléphone du client, même quand la carte est fermée.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  const { title, body, url, id } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, { body, icon: "/apple-icon.png", tag: id, data: { url } }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const { url } = event.notification.data;
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((windows) => {
      const open = windows.find((window) => new URL(window.url).pathname === url);
      return open ? open.focus() : self.clients.openWindow(url);
    }),
  );
});
