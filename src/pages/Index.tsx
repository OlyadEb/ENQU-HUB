import { useState } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { HomeView } from '@/components/views/HomeView';
import { NotesView } from '@/components/views/NotesView';
import { EventsView } from '@/components/views/EventsView';
import { TodosView } from '@/components/views/TodosView';
import { AlertsView } from '@/components/views/AlertsView';
import { useNotes, useTodos, useEvents } from '@/hooks/useStorage';
import { useSupabaseAlerts } from '@/hooks/useSupabaseAlerts';
import { useAlertScheduler } from '@/hooks/useAlertScheduler';
import { useBackButton } from '@/hooks/useBackButton';

type View = 'home' | 'notes' | 'events' | 'todos' | 'alerts';

const Index = () => {
  const [activeView, setActiveView] = useState<View>('home');
  const { notes, addNote, updateNote, deleteNote } = useNotes();
  const { todos, addTodo, toggleTodo, deleteTodo } = useTodos();
  const { events, addEvent, updateEvent, deleteEvent } = useEvents();
  const { alerts, addAlert, updateAlert, toggleAlert, deleteAlert, loading: alertsLoading, loaded: alertsLoaded } = useSupabaseAlerts();
  
  // Schedule alert notifications (browser or native)
  useAlertScheduler(alerts, alertsLoaded);
  useBackButton(activeView === 'home', () => setActiveView('home'));

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return (
          <HomeView
            notes={notes}
            todos={todos}
            events={events}
            alerts={alerts}
            onNavigate={setActiveView}
          />
        );
      case 'notes':
        return <NotesView notes={notes} onAdd={addNote} onUpdate={updateNote} onDelete={deleteNote} />;
      case 'events':
        return <EventsView events={events} onAdd={addEvent} onUpdate={updateEvent} onDelete={deleteEvent} />;
      case 'todos':
        return <TodosView todos={todos} onAdd={(text, priority) => addTodo(text, priority)} onToggle={toggleTodo} onDelete={deleteTodo} />;
      case 'alerts':
        return <AlertsView alerts={alerts} onAdd={addAlert} onUpdate={updateAlert} onToggle={toggleAlert} onDelete={deleteAlert} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-6 pb-nav">
        {renderView()}
      </main>
      <BottomNav activeView={activeView} onViewChange={setActiveView} />
    </div>
  );
};

export default Index;
