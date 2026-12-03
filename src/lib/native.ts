import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Alert } from '@/types';

export const isNative = Capacitor.isNativePlatform();

const CHANNEL_ID = 'enqu-alerts';

// Android needs a 32-bit integer id; alerts use UUID strings.
function notificationId(uuid: string) {
  let hash = 0;
  for (let i = 0; i < uuid.length; i++) hash = (hash * 31 + uuid.charCodeAt(i)) | 0;
  return Math.abs(hash) || 1;
}

async function replaceReminders(alerts: Alert[]) {
  const { notifications: pending } = await LocalNotifications.getPending();
  if (pending.length) await LocalNotifications.cancel({ notifications: pending });

  await LocalNotifications.createChannel({ id: CHANNEL_ID, name: 'Alerts', importance: 4 });

  const notifications = alerts
    .filter(a => a.isActive)
    .map(a => {
      const [hour, minute] = a.time.split(':').map(Number);
      return {
        id: notificationId(a.id),
        title: a.title,
        body: a.message || 'Alert reminder',
        channelId: CHANNEL_ID,
        // Repeats daily and fires even when the app is closed.
        schedule: { on: { hour, minute }, allowWhileIdle: true },
      };
    });

  if (notifications.length) await LocalNotifications.schedule({ notifications });
}

// Run syncs one at a time so quick edits cannot overlap.
let queue: Promise<void> = Promise.resolve();

export function syncReminders(alerts: Alert[]) {
  queue = queue
    .then(() => replaceReminders(alerts))
    .catch(error => console.error('Error scheduling reminders:', error));
  return queue;
}
