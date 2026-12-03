import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Calendar, Star } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface CalendarItem {
  type: 'holiday' | 'event';
  name: string;
  date?: string;
  time?: string;
}

interface CalendarDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CalendarItem[];
  dateLabel: string;
}

export function CalendarDetailDialog({
  open,
  onOpenChange,
  items,
  dateLabel,
}: CalendarDetailDialogProps) {
  const { language } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {dateLabel}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-4">
              {language === 'am' ? 'ምንም የለም' : 'Nothing scheduled'}
            </p>
          ) : (
            items.map((item, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${
                  item.type === 'holiday'
                    ? 'bg-destructive/10 border-destructive/30'
                    : 'bg-accent/10 border-accent/30'
                }`}
              >
                <div className="flex items-start gap-2">
                  {item.type === 'holiday' ? (
                    <Star className="h-4 w-4 text-destructive mt-0.5" />
                  ) : (
                    <Calendar className="h-4 w-4 text-accent mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{item.name}</span>
                      <Badge
                        variant={item.type === 'holiday' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {item.type === 'holiday'
                          ? language === 'am' ? 'በዓል' : 'Holiday'
                          : language === 'am' ? 'ዝግጅት' : 'Event'}
                      </Badge>
                    </div>
                    {item.time && (
                      <p className="text-sm text-muted-foreground mt-1">{item.time}</p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
