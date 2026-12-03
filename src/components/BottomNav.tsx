import { Home, FileText, Calendar, CheckSquare, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type View = 'home' | 'notes' | 'events' | 'todos' | 'alerts';

interface BottomNavProps {
  activeView: View;
  onViewChange: (view: View) => void;
}

const navItems: { view: View; icon: typeof Home; label: string }[] = [
  { view: 'home', icon: Home, label: 'Home' },
  { view: 'notes', icon: FileText, label: 'Notes' },
  { view: 'events', icon: Calendar, label: 'Events' },
  { view: 'todos', icon: CheckSquare, label: 'To-do' },
  { view: 'alerts', icon: Bell, label: 'Alerts' },
];

export function BottomNav({ activeView, onViewChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-border/50 px-2 py-2 pb-safe z-50">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map(({ view, icon: Icon, label }) => {
          const isActive = activeView === view;
          return (
            <Button
              key={view}
              variant={isActive ? "navActive" : "nav"}
              size="sm"
              onClick={() => onViewChange(view)}
              className={cn(
                "flex flex-col items-center gap-1 h-auto py-2 px-4 min-w-[60px]",
                isActive && "animate-scale-in"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "h-5 w-5")} />
              <span className="text-xs font-medium">{label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
