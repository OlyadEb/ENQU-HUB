import { useState, useEffect, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { isNative } from '@/lib/native';

const PERMISSION_EVENT = 'enqu-notification-permission';

const toPermission = (state: string): NotificationPermission =>
  state === 'granted' ? 'granted' : state === 'denied' ? 'denied' : 'default';

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    if (isNative) {
      setIsSupported(true);
      LocalNotifications.checkPermissions().then(r => setPermission(toPermission(r.display)));
      const onChange = (e: globalThis.Event) =>
        setPermission((e as CustomEvent<NotificationPermission>).detail);
      window.addEventListener(PERMISSION_EVENT, onChange);
      return () => window.removeEventListener(PERMISSION_EVENT, onChange);
    }
    setIsSupported('Notification' in window);
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (!isSupported) return false;
    
    try {
      if (isNative) {
        const next = toPermission((await LocalNotifications.requestPermissions()).display);
        window.dispatchEvent(new CustomEvent(PERMISSION_EVENT, { detail: next }));
        return next === 'granted';
      }
      const result = await Notification.requestPermission();
      setPermission(result);
      return result === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }, [isSupported]);

  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (isNative || !isSupported || permission !== 'granted') return null;
    
    try {
      return new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options,
      });
    } catch (error) {
      console.error('Error sending notification:', error);
      return null;
    }
  }, [isSupported, permission]);

  const scheduleNotification = useCallback((
    title: string,
    options: NotificationOptions,
    delayMs: number
  ) => {
    if (!isSupported || permission !== 'granted') return null;
    
    const timeoutId = setTimeout(() => {
      sendNotification(title, options);
    }, delayMs);
    
    return timeoutId;
  }, [isSupported, permission, sendNotification]);

  return {
    isSupported,
    permission,
    isEnabled: permission === 'granted',
    requestPermission,
    sendNotification,
    scheduleNotification,
  };
}
