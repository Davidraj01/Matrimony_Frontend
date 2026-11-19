import { getVapidPublicKey, subscribePush, unsubscribePush } from "../services/pushApi.js";

export const isPushSupported = () =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

// PushManager.subscribe needs the VAPID public key as a Uint8Array, but the
// backend (and every push tool) hands it over base64url-encoded.
function urlBase64ToUint8Array(base64) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export async function getExistingSubscription() {
  if (!isPushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return reg ? reg.pushManager.getSubscription() : null;
}

export async function enablePush() {
  if (!isPushSupported()) throw new Error("Push notifications aren't supported in this browser");

  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Notification permission denied");

  const { key } = await getVapidPublicKey();
  if (!key) throw new Error("Push isn't configured on this site yet");

  await navigator.serviceWorker.register("/sw.js");
  // register() can resolve before the worker is actually active — subscribe
  // right after that intermittently fails with "no active Service Worker".
  // .ready waits for an active worker controlling this page.
  const reg = await navigator.serviceWorker.ready;
  const subscription = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(key),
  });

  await subscribePush(subscription.toJSON());
  return subscription;
}

export async function disablePush() {
  const sub = await getExistingSubscription();
  if (!sub) return;
  await unsubscribePush(sub.endpoint).catch(() => {});
  await sub.unsubscribe();
}
