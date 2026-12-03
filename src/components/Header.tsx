import enquLogo from '@/assets/enqu-logo.png';
import { LanguageToggle } from '@/components/LanguageToggle';
import { NotificationToggle } from '@/components/NotificationToggle';

export function Header() {
  return (
    <header className="sticky top-0 z-40 glass border-b border-border/50 px-4 py-3 pt-safe">
      <div className="flex items-center justify-between max-w-lg mx-auto">
        <div className="flex items-center gap-3">
          <img src={enquLogo} alt="ENQU Logo" className="w-10 h-10 rounded-lg" />
          <div>
            <h1 className="text-xl font-bold text-gradient">ENQU</h1>
            <p className="text-xs text-muted-foreground">Your productivity hub</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <NotificationToggle />
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
