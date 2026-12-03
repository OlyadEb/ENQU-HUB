import { useEffect, useRef } from 'react';
import { Alert } from '@/types';
import { useNotifications } from './useNotifications';
import { isNative, syncReminders } from '@/lib/native';

export function useAlertScheduler(alerts: Alert[], loaded: boolean) {
  const { sendNotification, isEnabled, requestPermission, permission } = useNotifications();
  const scheduledAlerts = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    // Request permission on mount if not already granted
    if (permission === 'default') {
      requestPermission();
    }
  }, [permission, requestPermission]);

  useEffect(() => {
    // Clear all existing scheduled alerts
    scheduledAlerts.current.forEach(timeout => clearTimeout(timeout));
    scheduledAlerts.current.clear();

    if (!isEnabled) return;

    if (isNative) {
      // Wait for a successful load, so an offline start keeps existing reminders.
      if (loaded) syncReminders(alerts);
      return;
    }

    const now = new Date();
    const activeAlerts = alerts.filter(a => a.isActive);

    activeAlerts.forEach(alert => {
      const [hours, minutes] = alert.time.split(':').map(Number);
      const alertTime = new Date();
      alertTime.setHours(hours, minutes, 0, 0);

      // If the time has already passed today, schedule for tomorrow
      if (alertTime <= now) {
        alertTime.setDate(alertTime.getDate() + 1);
      }

      const delay = alertTime.getTime() - now.getTime();

      // Only schedule if within 24 hours
      if (delay > 0 && delay < 24 * 60 * 60 * 1000) {
        const timeout = setTimeout(() => {
          sendNotification(alert.title, {
            body: alert.message || 'Alert reminder',
            tag: alert.id,
            requireInteraction: true,
          });
        }, delay);

        scheduledAlerts.current.set(alert.id, timeout);
      }
    });

    return () => {
      scheduledAlerts.current.forEach(timeout => clearTimeout(timeout));
      scheduledAlerts.current.clear();
    };
  }, [alerts, loaded, isEnabled, sendNotification]);

  // Function to test an alert immediately
  const testAlert = (alert: Alert) => {
    if (!isEnabled) {
      requestPermission();
      return;
    }
    sendNotification(alert.title, {
      body: alert.message || 'Test alert',
      tag: `test-${alert.id}`,
    });
  };

  return { testAlert, isEnabled };
}