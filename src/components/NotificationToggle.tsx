import { Button } from '@/components/ui/button';
import { useNotifications } from '@/hooks/useNotifications';
import { Bell, BellOff } from 'lucide-react';
import { toast } from 'sonner';

export function NotificationToggle() {
  const { isSupported, isEnabled, permission, requestPermission } = useNotifications();

  if (!isSupported) return null;

  const handleClick = async () => {
    if (isEnabled) {
      toast.info('Notifications are enabled. Disable in browser settings.');
      return;
    }
    
    const granted = await requestPermission();
    if (granted) {
      toast.success('Notifications enabled!');
    } else {
      toast.error('Notification permission denied');
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleClick}
      className="h-9 w-9"
      title={isEnabled ? 'Notifications enabled' : 'Enable notifications'}
    >
      {isEnabled ? (
        <Bell className="h-4 w-4 text-primary" />
      ) : (
        <BellOff className="h-4 w-4 text-muted-foreground" />
      )}
    </Button>
  );
}
