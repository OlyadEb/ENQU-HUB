import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Calendar, CheckSquare, Bell, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Note, TodoItem, Event, Alert } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { EthiopianCalendar } from '@/components/calendar/EthiopianCalendar';
import { GregorianCalendar } from '@/components/calendar/GregorianCalendar';

interface HomeViewProps {
  notes: Note[];
  todos: TodoItem[];
  events: Event[];
  alerts: Alert[];
  onNavigate: (view: 'notes' | 'events' | 'todos' | 'alerts') => void;
}

export function HomeView({ notes, todos, events, alerts, onNavigate }: HomeViewProps) {
  const { t } = useLanguage();
  const completedTodos = todos.filter(t => t.completed).length;
  const activeAlerts = alerts.filter(a => a.isActive).length;
  const upcomingEvents = events.filter(e => new Date(e.date) >= new Date()).length;

  const stats = [
    {
      title: t('notes'),
      count: notes.length,
      icon: FileText,
      color: 'note-blue',
      view: 'notes' as const,
    },
    {
      title: t('events'),
      count: upcomingEvents,
      subtitle: t('upcoming').toLowerCase(),
      icon: Calendar,
      color: 'note-green',
      view: 'events' as const,
    },
    {
      title: t('todos'),
      count: `${completedTodos}/${todos.length}`,
      subtitle: t('completed').toLowerCase(),
      icon: CheckSquare,
      color: 'note-purple',
      view: 'todos' as const,
    },
    {
      title: t('alerts'),
      count: activeAlerts,
      subtitle: t('activeAlerts').toLowerCase(),
      icon: Bell,
      color: 'note-pink',
      view: 'alerts' as const,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">{t('welcome')}!</h2>
        <p className="text-muted-foreground">{t('dashboard')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        {stats.map(({ title, count, subtitle, icon: Icon, color, view }, index) => (
          <Card
            key={title}
            className={`${color} border cursor-pointer hover:scale-[1.02] transition-transform`}
            style={{ animationDelay: `${index * 100}ms` }}
            onClick={() => onNavigate(view)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Icon className="h-5 w-5 text-muted-foreground" />
                <span className="text-2xl font-bold">{count}</span>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm font-medium">{title}</p>
              {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Notes */}
      {notes.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{t('recentNotes')}</h3>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('notes')}>
              View all
            </Button>
          </div>
          <div className="space-y-2">
            {notes.slice(0, 2).map(note => (
              <Card key={note.id} className={`note-${note.color} border`}>
                <CardContent className="py-3">
                  <p className="font-medium truncate">{note.title}</p>
                  <p className="text-sm text-muted-foreground truncate">{note.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="space-y-3">
        <h3 className="font-semibold">{t('quickActions')}</h3>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => onNavigate('notes')}>
            <Plus className="h-4 w-4 mr-1" /> {t('newNote')}
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate('todos')}>
            <Plus className="h-4 w-4 mr-1" /> {t('add')} {t('todos')}
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate('events')}>
            <Plus className="h-4 w-4 mr-1" /> {t('newEvent')}
          </Button>
        </div>
      </div>

      {/* Dual Calendar - Now at bottom */}
      <div className="grid grid-cols-1 gap-4">
        <EthiopianCalendar events={events} />
        <GregorianCalendar events={events} />
      </div>
    </div>
  );
}