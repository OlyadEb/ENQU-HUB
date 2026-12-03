import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Plus, Trash2, X, Clock, Bell, Edit2 } from 'lucide-react';
import { Alert as AlertType } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';

interface AlertsViewProps {
  alerts: AlertType[];
  onAdd: (title: string, message: string, time: string) => void;
  onUpdate: (id: string, title: string, message: string, time: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function AlertsView({ alerts, onAdd, onUpdate, onToggle, onDelete }: AlertsViewProps) {
  const { t } = useLanguage();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [time, setTime] = useState('');

  const handleCreate = () => {
    if (!title.trim() || !time) return;
    onAdd(title.trim(), message.trim(), time);
    resetForm();
  };

  const handleUpdate = () => {
    if (!editingId || !title.trim() || !time) return;
    onUpdate(editingId, title.trim(), message.trim(), time);
    resetForm();
  };

  const startEdit = (alert: AlertType) => {
    setEditingId(alert.id);
    setTitle(alert.title);
    setMessage(alert.message || '');
    setTime(alert.time);
    setIsCreating(false);
  };

  const resetForm = () => {
    setTitle('');
    setMessage('');
    setTime('');
    setIsCreating(false);
    setEditingId(null);
  };

  const activeAlerts = alerts.filter(a => a.isActive);
  const inactiveAlerts = alerts.filter(a => !a.isActive);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t('alerts')}</h2>
          <p className="text-muted-foreground text-sm">{activeAlerts.length} {t('active').toLowerCase()}</p>
        </div>
        <Button onClick={() => { resetForm(); setIsCreating(!isCreating); }} size="icon">
          {isCreating || editingId ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
        </Button>
      </div>

      {(isCreating || editingId) && (
        <Card className="border-primary/50 animate-scale-in">
          <CardContent className="p-4 space-y-3">
            <Input
              placeholder={t('alertTitle')}
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="bg-background/50"
            />
            <Input
              placeholder={t('alertMessage')}
              value={message}
              onChange={e => setMessage(e.target.value)}
              className="bg-background/50"
            />
            <Input
              type="time"
              value={time}
              onChange={e => setTime(e.target.value)}
              className="bg-background/50"
              placeholder={t('alertTime')}
            />
            <Button 
              onClick={editingId ? handleUpdate : handleCreate} 
              className="w-full" 
              disabled={!title.trim() || !time}
            >
              {editingId ? t('save') : t('add')} {t('alerts')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Active Alerts */}
      {activeAlerts.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">{t('active')}</h3>
          {activeAlerts.map((alert, index) => (
            <Card
              key={alert.id}
              className="note-pink border animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold">{alert.title}</h3>
                    {alert.message && (
                      <p className="text-sm text-muted-foreground">{alert.message}</p>
                    )}
                    <span className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <Clock className="h-3 w-3" />
                      {alert.time}
                    </span>
                  </div>
                  <Switch checked={alert.isActive} onCheckedChange={() => onToggle(alert.id)} />
                  <Button
                    variant="ghost"
                    size="iconSm"
                    onClick={() => startEdit(alert)}
                    className="text-muted-foreground hover:text-foreground shrink-0"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="iconSm"
                    onClick={() => onDelete(alert.id)}
                    className="text-destructive hover:text-destructive shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Inactive Alerts */}
      {inactiveAlerts.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">{t('inactive')}</h3>
          {inactiveAlerts.map((alert, index) => (
            <Card
              key={alert.id}
              className="opacity-50 animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold">{alert.title}</h3>
                    <span className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <Clock className="h-3 w-3" />
                      {alert.time}
                    </span>
                  </div>
                  <Switch checked={alert.isActive} onCheckedChange={() => onToggle(alert.id)} />
                  <Button
                    variant="ghost"
                    size="iconSm"
                    onClick={() => startEdit(alert)}
                    className="text-muted-foreground hover:text-foreground shrink-0"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="iconSm"
                    onClick={() => onDelete(alert.id)}
                    className="text-destructive hover:text-destructive shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {alerts.length === 0 && !isCreating && (
        <div className="text-center py-12 text-muted-foreground">
          <p>{t('noAlerts')}</p>
          <p className="text-sm">{t('addFirstAlert')}</p>
        </div>
      )}
    </div>
  );
}
