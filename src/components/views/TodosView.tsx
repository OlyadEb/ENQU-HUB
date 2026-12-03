import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import { TodoItem, TodoFilter, Priority } from '@/types';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface TodosViewProps {
  todos: TodoItem[];
  onAdd: (text: string, priority: Priority, dueDate?: Date) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const priorityColors: Record<Priority, string> = {
  low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  high: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export function TodosView({ todos, onAdd, onToggle, onDelete }: TodosViewProps) {
  const { t } = useLanguage();
  const [newTodo, setNewTodo] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [filter, setFilter] = useState<TodoFilter>('all');

  const handleAdd = () => {
    if (!newTodo.trim()) return;
    onAdd(newTodo.trim(), priority);
    setNewTodo('');
    setPriority('medium');
  };

  // Add default priority for old todos without priority
  const normalizedTodos = todos.map(todo => ({
    ...todo,
    priority: todo.priority || 'medium',
  }));

  const filteredTodos = normalizedTodos.filter(todo => {
    if (filter === 'pending') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const completedCount = normalizedTodos.filter(t => t.completed).length;
  const pendingTodos = filteredTodos.filter(t => !t.completed);
  const completedTodos = filteredTodos.filter(t => t.completed);

  // Check for overdue/old uncompleted tasks (older than 1 day)
  const overdueTodos = pendingTodos.filter(todo => {
    const createdAt = new Date(todo.createdAt);
    const now = new Date();
    const daysDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
    return daysDiff > 1;
  });

  const filterOptions: { value: TodoFilter; label: string }[] = [
    { value: 'all', label: t('all') },
    { value: 'pending', label: t('pending') },
    { value: 'completed', label: t('completed') },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold">{t('todoList')}</h2>
        <p className="text-muted-foreground text-sm">
          {completedCount} {t('of')} {todos.length} {t('completed').toLowerCase()}
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {filterOptions.map(option => (
          <Button
            key={option.value}
            variant={filter === option.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(option.value)}
            className={cn(
              filter === option.value && 'gradient-primary border-0'
            )}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {/* Add todo form */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <Input
            placeholder={t('addTask')}
            value={newTodo}
            onChange={e => setNewTodo(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            className="bg-card"
          />
          <Button onClick={handleAdd} size="icon" disabled={!newTodo.trim()}>
            <Plus className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{t('priority')}:</span>
          <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
            <SelectTrigger className="w-32 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">{t('low')}</SelectItem>
              <SelectItem value="medium">{t('medium')}</SelectItem>
              <SelectItem value="high">{t('high')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Progress bar */}
      {todos.length > 0 && (
        <div className="space-y-2">
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full gradient-primary transition-all duration-500"
              style={{ width: `${(completedCount / todos.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Overdue tasks warning */}
      {overdueTodos.length > 0 && filter !== 'completed' && (
        <Card className="border-amber-500/30 bg-amber-500/10">
          <CardContent className="p-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <span className="text-sm text-amber-400">
              {overdueTodos.length} {t('overdue').toLowerCase()} {overdueTodos.length === 1 ? 'task' : 'tasks'}
            </span>
          </CardContent>
        </Card>
      )}

      {/* Pending tasks */}
      {pendingTodos.length > 0 && (
        <div className="space-y-2">
          {pendingTodos.map((todo, index) => (
            <Card
              key={todo.id}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-3 flex items-center gap-3">
                <Checkbox
                  checked={todo.completed}
                  onCheckedChange={() => onToggle(todo.id)}
                  className="h-5 w-5"
                />
                <div className="flex-1 min-w-0">
                  <span className="block truncate">{todo.text}</span>
                </div>
                <Badge variant="outline" className={cn('text-xs', priorityColors[todo.priority])}>
                  {t(todo.priority as 'low' | 'medium' | 'high')}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(todo.id)}
                  className="text-destructive hover:text-destructive h-8 w-8"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Completed tasks */}
      {completedTodos.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">{t('completed')}</h3>
          {completedTodos.map((todo, index) => (
            <Card
              key={todo.id}
              className="opacity-60 animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-3 flex items-center gap-3">
                <Checkbox
                  checked={todo.completed}
                  onCheckedChange={() => onToggle(todo.id)}
                  className="h-5 w-5"
                />
                <div className="flex-1 min-w-0">
                  <span className={cn("block truncate", todo.completed && "line-through text-muted-foreground")}>
                    {todo.text}
                  </span>
                </div>
                <Badge variant="outline" className={cn('text-xs opacity-50', priorityColors[todo.priority])}>
                  {t(todo.priority as 'low' | 'medium' | 'high')}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(todo.id)}
                  className="text-destructive hover:text-destructive h-8 w-8"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {filteredTodos.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>{t('noTasks')}</p>
          <p className="text-sm">{t('addFirstTask')}</p>
        </div>
      )}
    </div>
  );
}
