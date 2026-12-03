import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Alert } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { App } from '@capacitor/app';
import { isNative } from '@/lib/native';

export function useSupabaseAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const { toast } = useToast();

  // Fetch alerts from database
  const fetchAlerts = async () => {
    try {
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mappedAlerts: Alert[] = (data || []).map(row => ({
        id: row.id,
        title: row.title,
        message: row.message || undefined,
        time: row.time,
        isActive: row.is_active,
      }));

      setAlerts(mappedAlerts);
      setLoaded(true);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      toast({
        title: 'Error',
        description: 'Failed to load alerts',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Add alert
  const addAlert = async (title: string, message: string, time: string) => {
    try {
      const { data, error } = await supabase
        .from('alerts')
        .insert({
          title,
          message: message || null,
          time,
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;

      console.log('Alert created:', data);
    } catch (error) {
      console.error('Error adding alert:', error);
      toast({
        title: 'Error',
        description: 'Failed to create alert',
        variant: 'destructive',
      });
    }
  };

  // Update alert
  const updateAlert = async (id: string, title: string, message: string, time: string) => {
    try {
      const { error } = await supabase
        .from('alerts')
        .update({
          title,
          message: message || null,
          time,
        })
        .eq('id', id);

      if (error) throw error;

      console.log('Alert updated:', id);
    } catch (error) {
      console.error('Error updating alert:', error);
      toast({
        title: 'Error',
        description: 'Failed to update alert',
        variant: 'destructive',
      });
    }
  };

  // Toggle alert active status
  const toggleAlert = async (id: string) => {
    const alert = alerts.find(a => a.id === id);
    if (!alert) return;

    try {
      const { error } = await supabase
        .from('alerts')
        .update({ is_active: !alert.isActive })
        .eq('id', id);

      if (error) throw error;

      console.log('Alert toggled:', id);
    } catch (error) {
      console.error('Error toggling alert:', error);
      toast({
        title: 'Error',
        description: 'Failed to toggle alert',
        variant: 'destructive',
      });
    }
  };

  // Delete alert
  const deleteAlert = async (id: string) => {
    try {
      const { error } = await supabase
        .from('alerts')
        .delete()
        .eq('id', id);

      if (error) throw error;

      console.log('Alert deleted:', id);
    } catch (error) {
      console.error('Error deleting alert:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete alert',
        variant: 'destructive',
      });
    }
  };

  // Set up real-time subscription
  useEffect(() => {
    fetchAlerts();

    const channel = supabase
      .channel('alerts-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'alerts',
        },
        (payload) => {
          console.log('Realtime alert update:', payload);

          if (payload.eventType === 'INSERT') {
            const newAlert: Alert = {
              id: payload.new.id,
              title: payload.new.title,
              message: payload.new.message || undefined,
              time: payload.new.time,
              isActive: payload.new.is_active,
            };
            setAlerts(prev => [newAlert, ...prev]);
            
            // Show notification for new alert
            if (!isNative && 'Notification' in window && Notification.permission === 'granted' && payload.new.is_active) {
              new Notification(payload.new.title, {
                body: payload.new.message || 'New alert created',
                tag: payload.new.id,
              });
            }
          } else if (payload.eventType === 'UPDATE') {
            setAlerts(prev =>
              prev.map(alert =>
                alert.id === payload.new.id
                  ? {
                      id: payload.new.id,
                      title: payload.new.title,
                      message: payload.new.message || undefined,
                      time: payload.new.time,
                      isActive: payload.new.is_active,
                    }
                  : alert
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setAlerts(prev => prev.filter(alert => alert.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    // Changes made while the app was in the background are fetched on return.
    const resume = isNative ? App.addListener('resume', () => { fetchAlerts(); }) : null;

    return () => {
      resume?.then(l => l.remove());
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    alerts,
    loading,
    loaded,
    addAlert,
    updateAlert,
    toggleAlert,
    deleteAlert,
    refetch: fetchAlerts,
  };
}
