import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { ethiopianHolidays, Event } from '@/types';
import { toEthiopian } from '@/lib/ethiopianCalendar';
import { CalendarDetailDialog } from './CalendarDetailDialog';
import { format } from 'date-fns';

interface GregorianCalendarProps {
  events?: Event[];
}

const monthNamesEn = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const monthNamesAm = [
  'ጃንዩዌሪ', 'ፌብሩዌሪ', 'ማርች', 'ኤፕሪል', 'ሜይ', 'ጁን',
  'ጁላይ', 'ኦገስት', 'ሴፕቴምበር', 'ኦክቶበር', 'ኖቬምበር', 'ዲሴምበር'
];

export function GregorianCalendar({ events = [] }: GregorianCalendarProps) {
  const { language, t } = useLanguage();
  const today = new Date();
  
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const monthNames = language === 'am' ? monthNamesAm : monthNamesEn;
  const dayNames = language === 'am' 
    ? ['እሑ', 'ሰኞ', 'ማክ', 'ረቡ', 'ሐሙ', 'ዓር', 'ቅዳ']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const getEventsForDay = (day: number): Event[] => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      return (
        eventDate.getDate() === day &&
        eventDate.getMonth() === currentMonth &&
        eventDate.getFullYear() === currentYear
      );
    });
  };

  const hasEvent = (day: number): boolean => {
    return getEventsForDay(day).length > 0;
  };

  const getHoliday = (day: number): { isHoliday: boolean; name?: string; nameAm?: string } => {
    // Convert Gregorian to Ethiopian to check for holidays
    const gregDate = new Date(currentYear, currentMonth, day);
    const ethDate = toEthiopian(gregDate);
    
    const holiday = ethiopianHolidays.find(
      h => h.month === ethDate.month && h.day === ethDate.day
    );
    
    if (holiday) {
      return { isHoliday: true, name: holiday.name, nameAm: holiday.nameAm };
    }
    return { isHoliday: false };
  };

  const isToday = (day: number): boolean => {
    return (
      today.getDate() === day &&
      today.getMonth() === currentMonth &&
      today.getFullYear() === currentYear
    );
  };

  const handleDayClick = (day: number) => {
    const holidayInfo = getHoliday(day);
    const dayEvents = getEventsForDay(day);
    
    if (holidayInfo.isHoliday || dayEvents.length > 0) {
      setSelectedDay(day);
      setDialogOpen(true);
    }
  };

  const getDialogItems = () => {
    if (!selectedDay) return [];
    const items: { type: 'holiday' | 'event'; name: string; time?: string }[] = [];
    
    const holidayInfo = getHoliday(selectedDay);
    if (holidayInfo.isHoliday) {
      items.push({
        type: 'holiday',
        name: language === 'am' ? holidayInfo.nameAm! : holidayInfo.name!,
      });
    }
    
    const dayEvents = getEventsForDay(selectedDay);
    dayEvents.forEach(event => {
      items.push({
        type: 'event',
        name: event.title,
        time: event.time,
      });
    });
    
    return items;
  };

  const getDateLabel = () => {
    if (!selectedDay) return '';
    return format(new Date(currentYear, currentMonth, selectedDay), 'MMMM d, yyyy');
  };

  return (
    <>
      <Card className="glass border-border/50">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">
              {t('gregorianCalendar')}
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={prevMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={nextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {monthNames[currentMonth]} {currentYear}
          </p>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {dayNames.map(day => (
              <div key={day} className="text-[10px] font-medium text-muted-foreground py-1">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const holidayInfo = getHoliday(day);
              const hasEventOnDay = hasEvent(day);
              const isClickable = holidayInfo.isHoliday || hasEventOnDay;
              
              return (
                <button
                  key={day}
                  onClick={() => handleDayClick(day)}
                  disabled={!isClickable}
                  className={cn(
                    "aspect-square flex items-center justify-center text-xs rounded-md transition-colors relative",
                    isToday(day) && "gradient-primary text-primary-foreground font-bold",
                    !isToday(day) && holidayInfo.isHoliday && "bg-destructive/20 text-destructive font-semibold",
                    !isToday(day) && !holidayInfo.isHoliday && hasEventOnDay && "bg-accent/20 text-accent",
                    !isToday(day) && !holidayInfo.isHoliday && !hasEventOnDay && "hover:bg-secondary",
                    isClickable && "cursor-pointer hover:ring-2 hover:ring-primary/50"
                  )}
                  title={holidayInfo.isHoliday ? (language === 'am' ? holidayInfo.nameAm : holidayInfo.name) : undefined}
                >
                  {day}
                  <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5">
                    {holidayInfo.isHoliday && (
                      <span className="w-1 h-1 rounded-full bg-destructive" />
                    )}
                    {hasEventOnDay && (
                      <span className="w-1 h-1 rounded-full bg-accent" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          {/* Legend */}
          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-destructive" />
              {language === 'am' ? 'በዓላት' : 'Holidays'}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-accent" />
              {language === 'am' ? 'ዝግጅቶች' : 'Events'}
            </span>
          </div>
        </CardContent>
      </Card>

      <CalendarDetailDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        items={getDialogItems()}
        dateLabel={getDateLabel()}
      />
    </>
  );
}
