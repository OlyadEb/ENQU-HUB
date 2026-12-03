import { useState, useEffect } from 'react';
import { Note, TodoItem, Event, Alert } from '@/types';

const STORAGE_KEYS = {
  notes: 'enqu-notes',
  todos: 'enqu-todos',
  events: 'enqu-events',
  alerts: 'enqu-alerts',
};

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}

export function useNotes() {
  const [notes, setNotes] = useLocalStorage<Note[]>(STORAGE_KEYS.notes, []);

  const addNote = (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newNote: Note = {
      ...note,
      category: note.category || 'personal',
      isPinned: note.isPinned || false,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setNotes([newNote, ...notes]);
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(notes.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date() } : n));
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
  };

  return { notes, addNote, updateNote, deleteNote };
}

export function useTodos() {
  const [todos, setTodos] = useLocalStorage<TodoItem[]>(STORAGE_KEYS.todos, []);

  const addTodo = (text: string, priority: TodoItem['priority'] = 'medium', dueDate?: Date) => {
    const newTodo: TodoItem = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      priority,
      dueDate,
      createdAt: new Date(),
    };
    setTodos([newTodo, ...todos]);
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const updateTodoPriority = (id: string, priority: TodoItem['priority']) => {
    setTodos(todos.map(t => t.id === id ? { ...t, priority } : t));
  };

  return { todos, addTodo, toggleTodo, deleteTodo, updateTodoPriority };
}

export function useEvents() {
  const [events, setEvents] = useLocalStorage<Event[]>(STORAGE_KEYS.events, []);

  const addEvent = (event: Omit<Event, 'id'>) => {
    const newEvent: Event = {
      ...event,
      id: crypto.randomUUID(),
    };
    setEvents([newEvent, ...events]);
  };

  const updateEvent = (id: string, updates: Partial<Event>) => {
    setEvents(events.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };

  return { events, addEvent, updateEvent, deleteEvent };
}

export function useAlerts() {
  const [alerts, setAlerts] = useLocalStorage<Alert[]>(STORAGE_KEYS.alerts, []);

  const addAlert = (alert: Omit<Alert, 'id'>) => {
    const newAlert: Alert = {
      ...alert,
      id: crypto.randomUUID(),
    };
    setAlerts([newAlert, ...alerts]);
  };

  const updateAlert = (id: string, updates: Partial<Alert>) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const toggleAlert = (id: string) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  };

  const deleteAlert = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  return { alerts, addAlert, updateAlert, toggleAlert, deleteAlert };
}
