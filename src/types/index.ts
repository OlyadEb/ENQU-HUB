export type NoteColor = 'blue' | 'green' | 'purple' | 'pink';
export type NoteCategory = 'personal' | 'work' | 'ideas' | 'journal';
export type Priority = 'low' | 'medium' | 'high';
export type TodoFilter = 'all' | 'pending' | 'completed';

export interface Note {
  id: string;
  title: string;
  content: string;
  color: NoteColor;
  category: NoteCategory;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  dueDate?: Date;
  createdAt: Date;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: Date;
  time: string;
  isHoliday?: boolean;
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  time: string;
  isActive: boolean;
}

export type Language = 'en' | 'am';

// Ethiopian holidays
export interface Holiday {
  name: string;
  nameAm: string;
  month: number; // Ethiopian month (1-13)
  day: number;
}

export const ethiopianHolidays: Holiday[] = [
  { name: 'Ethiopian New Year', nameAm: 'እንቁጣጣሽ', month: 1, day: 1 },
  { name: 'Meskel', nameAm: 'መስቀል', month: 1, day: 17 },
  { name: 'Christmas', nameAm: 'ገና', month: 4, day: 29 },
  { name: 'Timkat', nameAm: 'ጥምቀት', month: 5, day: 11 },
  { name: 'Victory of Adwa', nameAm: 'የአድዋ ድል', month: 6, day: 23 },
  { name: 'Ethiopian Easter', nameAm: 'ፋሲካ', month: 8, day: 23 },
  { name: 'May Day', nameAm: 'የሰራተኞች ቀን', month: 8, day: 23 },
  { name: 'Patriots Day', nameAm: 'የአርበኞች ቀን', month: 8, day: 27 },
  { name: 'Downfall of Derg', nameAm: 'ደርግ የወደቀበት ቀን', month: 9, day: 20 },
];