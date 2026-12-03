import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Pin, Edit2, Calendar, Share2 } from 'lucide-react';
import { Note, NoteCategory } from '@/types';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { FullscreenNoteEditor } from '@/components/notes/FullscreenNoteEditor';
import { useToast } from '@/hooks/use-toast';

interface NotesViewProps {
  notes: Note[];
  onAdd: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdate: (id: string, updates: Partial<Note>) => void;
  onDelete: (id: string) => void;
}

const categories: { value: NoteCategory | 'all'; label: string; labelAm: string }[] = [
  { value: 'all', label: 'All', labelAm: 'ሁሉም' },
  { value: 'personal', label: 'Personal', labelAm: 'የግል' },
  { value: 'work', label: 'Work', labelAm: 'ስራ' },
  { value: 'ideas', label: 'Ideas', labelAm: 'ሀሳቦች' },
  { value: 'journal', label: 'Journal', labelAm: 'ማስታወሻ' },
];

export function NotesView({ notes, onAdd, onUpdate, onDelete }: NotesViewProps) {
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [filterCategory, setFilterCategory] = useState<NoteCategory | 'all'>('all');

  const shareNote = async (note: Note) => {
    const shareText = `${note.title}\n\n${note.content}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: note.title,
          text: shareText,
        });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          copyToClipboard(shareText);
        }
      }
    } else {
      copyToClipboard(shareText);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: language === 'am' ? 'ተቀድቷል' : 'Copied',
      description: language === 'am' ? 'ማስታወሻው ወደ ክሊፕቦርድ ተቀድቷል' : 'Note copied to clipboard',
    });
  };

  const handleSave = (noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    if (noteData.id) {
      onUpdate(noteData.id, {
        title: noteData.title,
        content: noteData.content,
        color: noteData.color,
        category: noteData.category,
        isPinned: noteData.isPinned,
      });
    } else {
      onAdd({
        title: noteData.title,
        content: noteData.content,
        color: noteData.color,
        category: noteData.category,
        isPinned: noteData.isPinned,
      });
    }
    setEditingNote(null);
  };

  const handleEdit = (note: Note) => {
    setEditingNote(note);
    setIsEditorOpen(true);
  };

  const handleCreate = () => {
    setEditingNote(null);
    setIsEditorOpen(true);
  };

  const togglePin = (note: Note) => {
    onUpdate(note.id, { isPinned: !note.isPinned });
  };

  const filteredNotes = notes.filter(note => 
    filterCategory === 'all' || note.category === filterCategory
  );

  // Sort: pinned first, then by date
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString(language === 'am' ? 'am-ET' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t('notes')}</h2>
          <p className="text-muted-foreground text-sm">{notes.length} {t('notes').toLowerCase()}</p>
        </div>
        <Button onClick={handleCreate} size="icon">
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map(cat => (
          <Button
            key={cat.value}
            variant={filterCategory === cat.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterCategory(cat.value)}
            className="whitespace-nowrap"
          >
            {language === 'am' ? cat.labelAm : cat.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-3">
        {sortedNotes.map((note, index) => (
          <Card
            key={note.id}
            className={cn('note-' + note.color, 'border animate-slide-up cursor-pointer')}
            style={{ animationDelay: `${index * 50}ms` }}
            onClick={() => handleEdit(note)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {note.isPinned && <Pin className="h-3 w-3 text-primary shrink-0" />}
                    <h3 className="font-semibold truncate">{note.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap line-clamp-3">
                    {note.content}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(note.createdAt)}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-background/50 capitalize">
                      {language === 'am' 
                        ? categories.find(c => c.value === note.category)?.labelAm 
                        : note.category || 'personal'}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="iconSm"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePin(note);
                    }}
                    className={cn(note.isPinned && 'text-primary')}
                  >
                    <Pin className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="iconSm"
                    onClick={(e) => {
                      e.stopPropagation();
                      shareNote(note);
                    }}
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="iconSm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(note);
                    }}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="iconSm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(note.id);
                    }}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {sortedNotes.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>{t('noNotes')}</p>
          <p className="text-sm">{t('addFirstNote')}</p>
        </div>
      )}

      <FullscreenNoteEditor
        note={editingNote}
        isOpen={isEditorOpen}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingNote(null);
        }}
        onSave={handleSave}
      />
    </div>
  );
}