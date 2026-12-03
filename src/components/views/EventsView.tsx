import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, X, Calendar as CalendarIcon, Clock, Edit2 } from 'lucide-react';
import { Event } from '@/types';
import { format } from 'date-fns';
import { useLanguage } from '@/contexts/LanguageContext';

interface EventsViewProps {
  events: Event[];
  onAdd: (event: Omit<Event, 'id'>) => void;
  onUpdate: (id: string, updates: Partial<Event>) => void;
  onDelete: (id: string) => void;
}

export function EventsView({ events, onAdd, onUpdate, onDelete }: EventsViewProps) {
  const { t } = useLanguage();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const handleCreate = () => {
    if (!title.trim() || !date) return;
    onAdd({
      title: title.trim(),
      description: description.trim(),
      date: new Date(date),
      time: time || '00:00',
    });
    resetForm();
  };

  const handleUpdate = () => {
    if (!editingId || !title.trim() || !date) return;
    onUpdate(editingId, {
      title: title.trim(),
      description: description.trim(),
      date: new Date(date),
      time: time || '00:00',
    });
    resetForm();
  };

  const startEdit = (event: Event) => {
    setEditingId(event.id);
    setTitle(event.title);
    setDescription(event.description || '');
    setDate(format(new Date(event.date), 'yyyy-MM-dd'));
    setTime(event.time || '');
    setIsCreating(false);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDate('');
    setTime('');
    setIsCreating(false);
    setEditingId(null);
  };

  const sortedEvents = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingEvents = sortedEvents.filter(e => new Date(e.date) >= today);
  const pastEvents = sortedEvents.filter(e => new Date(e.date) < today);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t('events')}</h2>
          <p className="text-muted-foreground text-sm">{upcomingEvents.length} {t('upcoming').toLowerCase()}</p>
        </div>
        <Button onClick={() => { resetForm(); setIsCreating(!isCreating); }} size="icon">
          {isCreating || editingId ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
        </Button>
      </div>

      {(isCreating || editingId) && (
        <Card className="border-primary/50 animate-scale-in">
          <CardContent className="p-4 space-y-3">
            <Input
              placeholder={t('eventTitle')}
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="bg-background/50"
            />
            <Textarea
              placeholder={t('eventDescription')}
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              className="bg-background/50 resize-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="bg-background/50"
              />
              <Input
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
                className="bg-background/50"
              />
            </div>
            <Button 
              onClick={editingId ? handleUpdate : handleCreate} 
              className="w-full" 
              disabled={!title.trim() || !date}
            >
              {editingId ? t('save') : t('add')} {t('events')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Events */}
      {upcomingEvents.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">{t('upcoming')}</h3>
          {upcomingEvents.map((event, index) => (
            <Card
              key={event.id}
              className="note-green border animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold">{event.title}</h3>
                    {event.description && (
                      <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" />
                        {format(new Date(event.date), 'MMM d, yyyy')}
                      </span>
                      {event.time && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {event.time}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="iconSm"
                      onClick={() => startEdit(event)}
                      className="text-muted-foreground hover:text-foreground shrink-0"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="iconSm"
                      onClick={() => onDelete(event.id)}
                      className="text-destructive hover:text-destructive shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">{t('past')}</h3>
          {pastEvents.map((event, index) => (
            <Card
              key={event.id}
              className="opacity-50 animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold">{event.title}</h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" />
                        {format(new Date(event.date), 'MMM d, yyyy')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="iconSm"
                      onClick={() => startEdit(event)}
                      className="text-muted-foreground hover:text-foreground shrink-0"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="iconSm"
                      onClick={() => onDelete(event.id)}
                      className="text-destructive hover:text-destructive shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {events.length === 0 && !isCreating && (
        <div className="text-center py-12 text-muted-foreground">
          <p>{t('noEvents')}</p>
          <p className="text-sm">{t('addFirstEvent')}</p>
        </div>
      )}
    </div>
  );
}
