import api from './api';

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export const requestPushPermission = async () => {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    console.warn('[Push] Push notifications not supported');
    return false;
  }

  const permission = await Notification.requestPermission();
  return permission === 'granted';
};

export const subscribeToPush = async () => {
  try {
    if (!VAPID_PUBLIC_KEY || VAPID_PUBLIC_KEY.startsWith('PLACEHOLDER')) {
      console.warn('[Push] VAPID key not configured — skipping push subscription');
      return null;
    }

    const registration = await navigator.serviceWorker.ready;
    const existingSub = await registration.pushManager.getSubscription();
    if (existingSub) {
      await sendSubscriptionToServer(existingSub);
      return existingSub;
    }

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });

    await sendSubscriptionToServer(subscription);
    return subscription;
  } catch (err) {
    console.error('[Push] Subscribe error:', err);
    return null;
  }
};

const sendSubscriptionToServer = async (subscription) => {
  const { endpoint, keys } = subscription.toJSON();
  await api.post('/notifications/subscribe', { endpoint, keys });
};

export const unsubscribeFromPush = async () => {
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    if (subscription) {
      await subscription.unsubscribe();
      await api.post('/notifications/unsubscribe');
    }
  } catch (err) {
    console.error('[Push] Unsubscribe error:', err);
  }
};
