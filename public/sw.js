// Browser push notifications. Registered from src/utils/pushNotifications.js
// after the user opts in — this file only runs in the background once that
// happens, it doesn't run on every page load.

self.addEventListener("push", (event) => {
  let data = { title: "Notification", body: "", url: "/" };
  try {
    data = { ...data, ...event.data.json() };
  } catch {
    // Non-JSON payload — fall back to the defaults above.
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/profile_avatar.png",
      badge: "/profile_avatar.png",
      data: { url: data.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes(targetUrl) && "focus" in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    }),
  );
});
