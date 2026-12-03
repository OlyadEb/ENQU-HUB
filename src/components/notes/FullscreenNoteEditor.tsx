import { useState, useEffect, useRef } from 'react';
import { pushBackHandler } from '@/lib/backButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { X, List, Save, Pin, PinOff } from 'lucide-react';
import { Note, NoteColor, NoteCategory } from '@/types';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';

interface FullscreenNoteEditorProps {
  note?: Note | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
}

const colors: { value: NoteColor; label: string; className: string }[] = [
  { value: 'blue', label: 'Blue', className: 'bg-note-blue/30 border-note-blue' },
  { value: 'green', label: 'Green', className: 'bg-note-green/30 border-note-green' },
  { value: 'purple', label: 'Purple', className: 'bg-note-purple/30 border-note-purple' },
  { value: 'pink', label: 'Pink', className: 'bg-note-pink/30 border-note-pink' },
];

const categories: { value: NoteCategory; label: string; labelAm: string }[] = [
  { value: 'personal', label: 'Personal', labelAm: 'የግል' },
  { value: 'work', label: 'Work', labelAm: 'ስራ' },
  { value: 'ideas', label: 'Ideas', labelAm: 'ሀሳቦች' },
  { value: 'journal', label: 'Journal', labelAm: 'ማስታወሻ ደብተር' },
];

export function FullscreenNoteEditor({ note, isOpen, onClose, onSave }: FullscreenNoteEditorProps) {
  const { language, t } = useLanguage();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedColor, setSelectedColor] = useState<NoteColor>('blue');
  const [selectedCategory, setSelectedCategory] = useState<NoteCategory>('personal');
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setSelectedColor(note.color);
      setSelectedCategory(note.category || 'personal');
      setIsPinned(note.isPinned || false);
    } else {
      setTitle('');
      setContent('');
      setSelectedColor('blue');
      setSelectedCategory('personal');
      setIsPinned(false);
    }
  }, [note, isOpen]);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({
      id: note?.id,
      title: title.trim(),
      content: content.trim(),
      color: selectedColor,
      category: selectedCategory,
      isPinned,
    });
    onClose();
  };

  const insertBullet = () => {
    const bullet = '\n• ';
    setContent(prev => prev + bullet);
  };

  // Android back saves a titled note instead of discarding it.
  const backRef = useRef(() => {});
  backRef.current = () => (title.trim() ? handleSave() : onClose());

  useEffect(() => {
    if (!isOpen) return;
    return pushBackHandler(() => backRef.current());
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-background flex flex-col safe-y animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsPinned(!isPinned)}
            className={cn(isPinned && 'text-primary')}
          >
            {isPinned ? <Pin className="h-5 w-5" /> : <PinOff className="h-5 w-5" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={insertBullet}>
            <List className="h-5 w-5" />
          </Button>
          <Button onClick={handleSave} disabled={!title.trim()}>
            <Save className="h-4 w-4 mr-2" />
            {t('save')}
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        <Input
          placeholder={t('noteTitle')}
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="text-xl font-semibold border-none bg-transparent px-0 focus-visible:ring-0"
          autoFocus
        />

        {/* Category Selection */}
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <Button
              key={cat.value}
              variant={selectedCategory === cat.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat.value)}
              className="text-xs"
            >
              {language === 'am' ? cat.labelAm : cat.label}
            </Button>
          ))}
        </div>

        {/* Color Selection */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Color:</span>
          {colors.map(color => (
            <button
              key={color.value}
              onClick={() => setSelectedColor(color.value)}
              className={cn(
                'w-6 h-6 rounded-full border-2 transition-transform',
                color.className,
                selectedColor === color.value && 'scale-125 ring-2 ring-primary'
              )}
            />
          ))}
        </div>

        <Textarea
          placeholder={t('noteContent')}
          value={content}
          onChange={e => setContent(e.target.value)}
          className="flex-1 min-h-[300px] border-none bg-transparent px-0 resize-none focus-visible:ring-0 text-base leading-relaxed"
        />
      </div>
    </div>
  );
}