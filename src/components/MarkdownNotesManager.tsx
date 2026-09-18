import React, { useState, useEffect, useRef } from 'react';
import Markdown from 'react-markdown';
import {
  FileText,
  Plus,
  Trash2,
  Download,
  Upload,
  Search,
  Eye,
  Edit3,
  Check,
  Tag,
  Clock,
  Sparkles,
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  List,
  CheckSquare,
  Quote,
  Code,
  Table as TableIcon,
  Copy,
  FolderDown,
  BookOpen
} from 'lucide-react';
import { MarkdownNote } from '../types';
import {
  getAllMarkdownNotes,
  saveMarkdownNote,
  deleteMarkdownNote,
  exportAllNotesAsMarkdownDocument
} from '../services/storage';

interface MarkdownNotesManagerProps {
  onRefreshParentData?: () => Promise<void>;
}

const NOTE_TEMPLATES = [
  {
    name: 'Form & Technique Checklist',
    content: `# [Exercise Name] Form Checklist

> **Target Muscle:** Chest / Lats / Quads / Hamstrings  
> **Key Risk Area:** Lower back / Shoulder joint / Knee alignment  

---

### Setup & Grip
- [ ] Feet placed shoulder-width apart, rooted into the floor
- [ ] Grip even and thumb wrapped securely around bar/handle
- [ ] Scapula retracted and depressed before initiation
- [ ] Deep diaphragmatic brace (360° abdominal tension)

---

### Execution & Cadence (Tempo: 3-0-1-0)
- [ ] 3-second controlled eccentric (descent)
- [ ] Pause momentarily at full stretch without losing tension
- [ ] Explosive, intentional drive through target muscle
- [ ] Lockout without hyperextending joints

---

### Common Faults to Avoid
1. Flaring elbows excessively
2. Bouncing weight off chest or joints
3. Shrugging shoulders into ears
`,
  },
  {
    name: 'Daily Workout Training Log',
    content: `# Training Session Log — [Date: YYYY-MM-DD]

**Routine:** Push / Pull / Legs / Full Body  
**Sleep / Readiness:** 8/10 | **Pre-Workout Fuel:** Oats + Espresso  

---

### Exercise Performance Table:

| Exercise | Set 1 | Set 2 | Set 3 | Set 4 | RPE / Notes |
|---|---|---|---|---|---|
| Main Compound 1 | 80kg x 8 | 85kg x 6 | 85kg x 6 | 80kg x 8 | Felt smooth, solid brace |
| Main Compound 2 | 60kg x 10 | 65kg x 8 | 65kg x 8 | 60kg x 10 | Strict form |
| Accessory 1 | 25kg x 12 | 25kg x 12 | 25kg x 10 | Drop 20kg | Peak pump |
| Accessory 2 | 15kg x 15 | 15kg x 15 | 15kg x 15 | — | Strict tempo |

---

### Post-Workout Notes & Learnings
- Hydration: 2 liters during session
- Key win: Hit new rep target on Compound 1
- Next session goal: Add +1kg or 1 rep
`,
  },
  {
    name: 'Mobility & Stretching Routine',
    content: `# Daily Mobility & Posture Protocol

Targeting hip flexors, thoracic extension, and ankle dorsiflexion:

---

### Sequence (10–12 Minutes)
1. **Thoracic Foam Rolling** — 2 mins (upper back extension)
2. **Couch Stretch (Hip Flexors)** — 90s each side
3. **90/90 Hip Mobility Flow** — 10 dynamic rotations
4. **Deep Squat Pry & Ankle Rocking** — 2 mins holding kettlebell
5. **Dead Hangs from Bar** — 2 x 45s (spinal decompression)

---

### Daily Habits
- [ ] Morning dead hang completed
- [ ] Desk posture check every hour
- [ ] Evening hamstring and pec doorway stretches
`,
  },
];

export const MarkdownNotesManager: React.FC<MarkdownNotesManagerProps> = ({
  onRefreshParentData,
}) => {
  const [notes, setNotes] = useState<MarkdownNote[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewMode, setPreviewMode] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'info' } | null>(null);

  // Active note editing fields
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [category, setCategory] = useState<string>('General');
  const [tagsInput, setTagsInput] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const editorTextareaRef = useRef<HTMLTextAreaElement>(null);
  const importFileInputRef = useRef<HTMLInputElement>(null);

  // Load notes on mount
  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    const loaded = await getAllMarkdownNotes();
    setNotes(loaded);
    if (loaded.length > 0 && !selectedNoteId) {
      selectNote(loaded[0]);
    }
  };

  const selectNote = (note: MarkdownNote) => {
    setSelectedNoteId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category || 'General');
    setTagsInput((note.tags || []).join(', '));
    setPreviewMode(false);
  };

  const handleCreateNewNote = () => {
    const newNote: MarkdownNote = {
      id: `note-${Date.now()}`,
      title: 'Untitled Workout Note',
      category: 'General',
      tags: ['Gym'],
      content: `# Untitled Note\n\nTake down your workout notes in **Markdown** format...\n\n- [ ] Task 1\n- [ ] Task 2\n`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    saveMarkdownNote(newNote).then((updatedList) => {
      setNotes(updatedList);
      selectNote(newNote);
      showMessage('New note created', 'success');
    });
  };

  const handleSaveNote = async () => {
    if (!selectedNoteId) return;
    setIsSaving(true);
    try {
      const parsedTags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const updatedNote: MarkdownNote = {
        id: selectedNoteId,
        title: title.trim() || 'Untitled Note',
        category: category.trim() || 'General',
        tags: parsedTags,
        content: content,
        createdAt: notes.find((n) => n.id === selectedNoteId)?.createdAt || Date.now(),
        updatedAt: Date.now(),
      };

      const updatedList = await saveMarkdownNote(updatedNote);
      setNotes(updatedList);
      showMessage('Note saved successfully', 'success');
      onRefreshParentData?.();
    } catch (err) {
      console.error('Failed to save note:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNote = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!confirm('Are you sure you want to delete this note?')) return;
    const updatedList = await deleteMarkdownNote(id);
    setNotes(updatedList);
    if (selectedNoteId === id) {
      if (updatedList.length > 0) {
        selectNote(updatedList[0]);
      } else {
        setSelectedNoteId(null);
        setTitle('');
        setContent('');
        setCategory('');
        setTagsInput('');
      }
    }
    showMessage('Note deleted', 'info');
  };

  const showMessage = (text: string, type: 'success' | 'info' = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 2500);
  };

  // Helper toolbar snippet injector
  const insertSnippet = (prefix: string, suffix: string = '') => {
    const textarea = editorTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.substring(start, end);
    const replacement = `${prefix}${selected || 'text'}${suffix}`;
    const newContent = content.substring(0, start) + replacement + content.substring(end);
    setContent(newContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + (selected.length || 4));
    }, 0);
  };

  const applyTemplate = (templateContent: string) => {
    if (content.trim() && !confirm('Replace current note content with template?')) return;
    setContent(templateContent);
    showMessage('Template applied!', 'success');
  };

  // Export current note as .md file
  const handleExportSingleNoteMd = () => {
    if (!content.trim()) return;
    const safeTitle = (title || 'workout-note')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const filename = `${safeTitle}.md`;

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showMessage(`Exported ${filename}`, 'success');
  };

  // Export all notes + workout logs as consolidated .md document
  const handleExportAllMarkdown = async () => {
    try {
      const doc = await exportAllNotesAsMarkdownDocument();
      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `workout-vault-complete-notes-${dateStr}.md`;

      const blob = new Blob([doc], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      showMessage('All notes exported to Markdown (.md)', 'success');
    } catch (err) {
      console.error('Error exporting markdown archive:', err);
    }
  };

  // Import external .md file directly into notes
  const handleImportMdFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const textContent = reader.result as string;
        const cleanName = file.name.replace(/\.(md|markdown|txt)$/i, '');
        const newNote: MarkdownNote = {
          id: `note-${Date.now()}`,
          title: cleanName || 'Imported Note',
          category: 'Imported',
          tags: ['Markdown'],
          content: textContent,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        const updated = await saveMarkdownNote(newNote);
        setNotes(updated);
        selectNote(newNote);
        showMessage(`Imported "${file.name}"`, 'success');
      } catch (err) {
        console.error('Failed to import markdown file:', err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Interactive checkbox toggler in preview
  const handleCheckboxToggle = (index: number) => {
    const lines = content.split('\n');
    let checkboxCount = 0;
    const newLines = lines.map((line) => {
      const uncheckedMatch = line.match(/^(\s*[-*]\s+)\[ \](.*)$/);
      const checkedMatch = line.match(/^(\s*[-*]\s+)\[[xX]\](.*)$/);

      if (uncheckedMatch) {
        if (checkboxCount === index) {
          checkboxCount++;
          return `${uncheckedMatch[1]}[x]${uncheckedMatch[2]}`;
        }
        checkboxCount++;
      } else if (checkedMatch) {
        if (checkboxCount === index) {
          checkboxCount++;
          return `${checkedMatch[1]}[ ]${checkedMatch[2]}`;
        }
        checkboxCount++;
      }
      return line;
    });

    const newContent = newLines.join('\n');
    setContent(newContent);
    if (selectedNoteId) {
      const active = notes.find((n) => n.id === selectedNoteId);
      if (active) {
        saveMarkdownNote({ ...active, content: newContent, updatedAt: Date.now() }).then(setNotes);
      }
    }
  };

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      (n.category && n.category.toLowerCase().includes(q)) ||
      (n.tags && n.tags.some((t) => t.toLowerCase().includes(q)))
    );
  });

  return (
    <div className="space-y-4">
      {/* Top Banner & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-stone-800">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-amber-500" />
            Training Notes in Markdown (.md)
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-0.5">
            Create structured cues, training logs, and checklists with native .md export &amp; import.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleCreateNewNote}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>New .md Note</span>
          </button>

          <button
            type="button"
            onClick={handleExportAllMarkdown}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-300 text-xs font-medium border border-stone-300 dark:border-stone-700 transition"
            title="Export all notes, cues, and routines as a single .md file"
          >
            <FolderDown className="w-3.5 h-3.5 text-amber-500" />
            <span>Export All (.md)</span>
          </button>

          <input
            ref={importFileInputRef}
            type="file"
            accept=".md,.markdown,.txt"
            onChange={handleImportMdFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importFileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-300 text-xs font-medium border border-stone-300 dark:border-stone-700 transition"
            title="Import an existing .md file into your offline notes"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import .md</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-2.5 rounded-xl text-xs flex items-center justify-between transition ${
            statusMsg.type === 'success'
              ? 'bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Check className="w-4 h-4" />
            {statusMsg.text}
          </span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-stone-500 hover:text-stone-700"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Grid: Left Notes List + Right Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Notes Navigation List */}
        <div className="lg:col-span-4 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-3 shadow-xs space-y-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-stone-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes or tags..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-xs focus:outline-none focus:border-amber-500 transition"
            />
          </div>

          {/* Notes items list */}
          <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-8 text-stone-400 text-xs">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-40 text-amber-500" />
                <p>No notes found</p>
                <button
                  type="button"
                  onClick={handleCreateNewNote}
                  className="mt-2 text-amber-500 hover:underline font-semibold"
                >
                  Create your first note
                </button>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = note.id === selectedNoteId;
                return (
                  <div
                    key={note.id}
                    onClick={() => selectNote(note)}
                    className={`group p-3 rounded-xl cursor-pointer border transition text-left relative ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500/40 dark:bg-amber-500/15 dark:border-amber-500/40'
                        : 'bg-stone-50 hover:bg-stone-100 dark:bg-stone-950/50 dark:hover:bg-stone-950 border-stone-200/80 dark:border-stone-800/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate flex-1">
                        {note.title || 'Untitled Note'}
                      </h4>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400 font-mono shrink-0">
                        .md
                      </span>
                    </div>

                    <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-2 mt-1 leading-snug">
                      {note.content.replace(/[#*`_>[\]-]/g, '').trim()}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-2 pt-1.5 border-t border-stone-200/60 dark:border-stone-800/60 text-[10px] text-stone-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        {new Date(note.updatedAt).toLocaleDateString()}
                      </span>

                      {note.category && (
                        <span className="px-1.5 py-0.5 rounded bg-stone-200/70 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                          {note.category}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={(e) => handleDeleteNote(note.id, e)}
                        className="opacity-0 group-hover:opacity-100 text-stone-400 hover:text-rose-500 p-0.5 rounded transition"
                        title="Delete note"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Markdown Editor & Live Preview */}
        <div className="lg:col-span-8 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-xs space-y-3">
          {selectedNoteId ? (
            <>
              {/* Note Header: Title, Category & Top Bar */}
              <div className="space-y-2 pb-2 border-b border-stone-200 dark:border-stone-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Note Title (e.g. Chest Form Cues & Cadence)"
                    className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 bg-transparent border-b border-transparent hover:border-stone-300 dark:hover:border-stone-700 focus:border-amber-500 focus:outline-none px-1 py-0.5 w-full transition"
                  />

                  {/* Top Note Actions */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                    {/* Write vs Preview Toggle */}
                    <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-950 p-1 rounded-xl border border-stone-200 dark:border-stone-800">
                      <button
                        type="button"
                        onClick={() => setPreviewMode(false)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                          !previewMode
                            ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                            : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                        }`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Write</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode(true)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                          previewMode
                            ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                            : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                    </div>

                    {/* Download as .md */}
                    <button
                      type="button"
                      onClick={handleExportSingleNoteMd}
                      className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-700 transition"
                      title="Download as .md file"
                    >
                      <Download className="w-4 h-4 text-amber-500" />
                    </button>

                    {/* Save Button */}
                    <button
                      type="button"
                      onClick={handleSaveNote}
                      disabled={isSaving}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20 transition active:scale-95 disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      <span>{isSaving ? 'Saving...' : 'Save .md'}</span>
                    </button>
                  </div>
                </div>

                {/* Metadata Row: Category, Tags, Templates */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-medium text-stone-400">Category:</span>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g. Form Cues"
                      className="px-2 py-0.5 rounded-lg bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200 text-xs focus:outline-none focus:border-amber-500 w-28"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <Tag className="w-3 h-3 text-stone-400" />
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="Tags (comma separated)..."
                      className="px-2 py-0.5 rounded-lg bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200 text-xs focus:outline-none focus:border-amber-500 w-44"
                    />
                  </div>

                  {/* Templates Quick Insert */}
                  <div className="ml-auto flex items-center gap-1">
                    <span className="text-[11px] text-stone-400 hidden sm:inline">Templates:</span>
                    <select
                      onChange={(e) => {
                        const tmpl = NOTE_TEMPLATES.find((t) => t.name === e.target.value);
                        if (tmpl) applyTemplate(tmpl.content);
                        e.target.value = '';
                      }}
                      defaultValue=""
                      className="px-2 py-0.5 rounded-lg bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 text-xs focus:outline-none cursor-pointer"
                    >
                      <option value="" disabled>
                        Insert Workout Template...
                      </option>
                      {NOTE_TEMPLATES.map((tmpl) => (
                        <option key={tmpl.name} value={tmpl.name}>
                          {tmpl.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Markdown Toolbar (Active in Write Mode) */}
              {!previewMode && (
                <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800/80 overflow-x-auto no-scrollbar text-stone-700 dark:text-stone-300">
                  <button
                    type="button"
                    onClick={() => insertSnippet('**', '**')}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800"
                    title="Bold (**text**)"
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('*', '*')}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800"
                    title="Italic (*text*)"
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <div className="w-px h-4 bg-stone-300 dark:bg-stone-800 mx-0.5" />
                  <button
                    type="button"
                    onClick={() => insertSnippet('# ')}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800"
                    title="Heading 1 (# Title)"
                  >
                    <Heading1 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('## ')}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800"
                    title="Heading 2 (## Subtitle)"
                  >
                    <Heading2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('### ')}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800"
                    title="Heading 3 (### Section)"
                  >
                    <Heading3 className="w-3.5 h-3.5" />
                  </button>
                  <div className="w-px h-4 bg-stone-300 dark:bg-stone-800 mx-0.5" />
                  <button
                    type="button"
                    onClick={() => insertSnippet('- [ ] ')}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800 text-amber-600 dark:text-amber-400 font-bold"
                    title="Checklist Item (- [ ] Task)"
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('- ')}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800"
                    title="Bullet List (- Item)"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('> ')}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800"
                    title="Blockquote (> Quote)"
                  >
                    <Quote className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertSnippet(
                        '\n| Exercise | Sets x Reps | Weight | Notes |\n|---|---|---|---|\n| Squats | 3 x 8 | 100kg | Clean |\n'
                      )
                    }
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800"
                    title="Insert Exercise Table"
                  >
                    <TableIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('`', '`')}
                    className="p-1.5 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800 font-mono text-xs"
                    title="Inline Code (`code`)"
                  >
                    <Code className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] text-stone-400 dark:text-stone-500 ml-auto pr-2 hidden md:inline">
                    Markdown Format Supported
                  </span>
                </div>
              )}

              {/* Text Area (Write Mode) or Markdown Rendered (Preview Mode) */}
              {previewMode ? (
                <div className="w-full min-h-[420px] max-h-[600px] overflow-y-auto p-4 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100">
                  <div className="prose prose-sm dark:prose-invert max-w-none leading-relaxed prose-headings:font-bold prose-a:text-amber-500 prose-table:border-collapse prose-th:border prose-th:border-stone-300 dark:prose-th:border-stone-700 prose-td:border prose-td:border-stone-300 dark:prose-td:border-stone-700 prose-th:p-2 prose-td:p-2">
                    <Markdown>{content}</Markdown>
                  </div>
                </div>
              ) : (
                <textarea
                  ref={editorTextareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Type your notes in Markdown here... Use # for headings, - [ ] for checklists, **bold**, etc."
                  rows={18}
                  className="w-full p-4 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 font-mono text-xs leading-relaxed focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 resize-y transition"
                />
              )}

              {/* Bottom bar with status info */}
              <div className="flex items-center justify-between text-[11px] text-stone-400 pt-1">
                <span>
                  {content.length} characters • {content.split(/\s+/).filter(Boolean).length} words
                </span>
                <span className="flex items-center gap-1">
                  <span>Press</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-stone-200 dark:bg-stone-800 font-mono text-[10px]">
                    Ctrl+Enter
                  </kbd>
                  <span>to save</span>
                </span>
              </div>
            </>
          ) : (
            <div className="text-center py-20 text-stone-400 space-y-3">
              <FileText className="w-12 h-12 mx-auto text-stone-300 dark:text-stone-700" />
              <p className="text-sm font-medium">Select a note from the left, or create a new one</p>
              <button
                type="button"
                onClick={handleCreateNewNote}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/20 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Note</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
