import React, { useState, useRef } from 'react';
import {
  Smartphone,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  Layers,
  Dumbbell,
  HardDrive,
  ShieldCheck,
  X,
  FileCode,
  RefreshCw,
  FileArchive,
  Flame,
  Info
} from 'lucide-react';
import {
  exportBackupZip,
  exportBackupJson,
  importBackupZipOrFile,
  exportAllNotesAsMarkdownDocument
} from '../services/storage';

interface BackupTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  workoutCount: number;
  folderCount: number;
  resourceCount: number;
  storageUsedMb?: string;
  onRestoreComplete: () => Promise<void>;
  currentStreak?: number;
  loggedDaysCount?: number;
}

export const BackupTransferModal: React.FC<BackupTransferModalProps> = ({
  isOpen,
  onClose,
  workoutCount,
  folderCount,
  resourceCount,
  storageUsedMb = '0',
  onRestoreComplete,
  currentStreak = 0,
  loggedDaysCount = 0,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');

  // Export state
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportStatusText, setExportStatusText] = useState<string>('');
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  // Import state
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [importProgress, setImportProgress] = useState<number>(0);
  const [importStatusText, setImportStatusText] = useState<string>('');
  const [importSuccessResult, setImportSuccessResult] = useState<{
    workouts: number;
    folders: number;
    resources: number;
    notes: number;
    completions: number;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Primary 1-click All-in-One ZIP export
  const handleExportZip = async () => {
    setIsExporting(true);
    setExportProgress(5);
    setExportStatusText('Initializing all-in-one ZIP vault...');
    setErrorMessage(null);
    setExportSuccess(false);

    try {
      const { blob, filename, stats } = await exportBackupZip((status, pct) => {
        setExportStatusText(status);
        setExportProgress(pct);
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportSuccess(true);
      setExportStatusText(
        `Exported ${filename} (${(blob.size / (1024 * 1024)).toFixed(1)} MB) with ${stats.workouts} exercises, ${stats.folders} folders, ${stats.notes} notes, and ${stats.completionsDays} streak days!`
      );
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(`Export failed: ${error.message || 'Unknown error'}`);
    } finally {
      setIsExporting(false);
    }
  };

  // Legacy format export (.workoutbackup)
  const handleExportLegacyJson = async () => {
    setIsExporting(true);
    setExportProgress(5);
    setExportStatusText('Preparing structured JSON backup...');
    setErrorMessage(null);
    setExportSuccess(false);

    try {
      const jsonString = await exportBackupJson((status, pct) => {
        setExportStatusText(status);
        setExportProgress(pct);
      });

      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `workout-vault-backup-${dateStr}.workoutbackup`;

      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportSuccess(true);
      setExportStatusText(`Backup successfully saved as ${filename}`);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(`Export failed: ${error.message || 'Unknown error'}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportMarkdownSummary = async () => {
    try {
      const doc = await exportAllNotesAsMarkdownDocument();
      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `workout-notes-and-cues-${dateStr}.md`;

      const blob = new Blob([doc], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export markdown:', err);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    executeImport(file);
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      executeImport(file);
    }
  };

  const executeImport = async (file: File) => {
    setIsImporting(true);
    setImportProgress(5);
    setImportStatusText(`Opening ${file.name}...`);
    setErrorMessage(null);
    setImportSuccessResult(null);

    try {
      const result = await importBackupZipOrFile(file, (status, pct) => {
        setImportStatusText(status);
        setImportProgress(pct);
      });

      // Refresh app state
      await onRestoreComplete();

      setImportSuccessResult({
        workouts: result.workoutMedia.length,
        folders: result.folders.length,
        resources: result.resourceMedia.length,
        notes: result.markdownNotes.length,
        completions: result.completionsDays,
      });
      setImportStatusText('Restoration complete!');
    } catch (err: unknown) {
      const error = err as Error;
      console.error('Import error:', error);
      setErrorMessage(
        error.message || 'Failed to restore backup. Please make sure the file is a valid .zip or .workoutbackup.'
      );
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div
      id="backup-transfer-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        id="backup-transfer-modal"
        className="w-full max-w-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/30">
              <FileArchive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                All-in-One Vault Backup &amp; Device Transfer
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Export or import your complete workout vault as a single .zip file
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-stone-200 dark:border-stone-800 px-5 pt-3 bg-stone-50/40 dark:bg-stone-950/20">
          <button
            type="button"
            onClick={() => {
              setActiveTab('export');
              setErrorMessage(null);
            }}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-bold border-b-2 transition ${
              activeTab === 'export'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>1. Export All-in-One .ZIP</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('import');
              setErrorMessage(null);
            }}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-bold border-b-2 transition ${
              activeTab === 'import'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>2. Tap / Drop .ZIP to Restore</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Storage Explanation & Data Snapshot */}
          <div className="p-3.5 rounded-xl bg-stone-100/70 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800/80">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 mb-2">
              <span className="flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-amber-500" />
                <span>Device Storage Snapshot</span>
              </span>
              <span className="text-stone-500 font-mono text-[11px]">~{storageUsedMb} MB cached offline</span>
            </div>

            {/* Storage explanation banner */}
            <div className="flex items-start gap-1.5 mb-2.5 p-2 rounded-lg bg-white/70 dark:bg-stone-900/70 border border-stone-200 dark:border-stone-800 text-[11px] text-stone-600 dark:text-stone-400">
              <Info className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span>
                <strong>Storage Location:</strong> All routines, original videos/diagrams, and streaks are preserved locally inside your browser&apos;s <strong>IndexedDB</strong> and local cache. No cloud login required.
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <Dumbbell className="w-3.5 h-3.5 mx-auto text-amber-500 mb-1" />
                <span className="font-bold text-stone-900 dark:text-stone-100 block">
                  {workoutCount}
                </span>
                <span className="text-[10px] text-stone-500">Exercises</span>
              </div>

              <div className="p-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <Layers className="w-3.5 h-3.5 mx-auto text-amber-500 mb-1" />
                <span className="font-bold text-stone-900 dark:text-stone-100 block">
                  {folderCount}
                </span>
                <span className="text-[10px] text-stone-500">Folders ({resourceCount} clips)</span>
              </div>

              <div className="p-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <FileText className="w-3.5 h-3.5 mx-auto text-amber-500 mb-1" />
                <span className="font-bold text-stone-900 dark:text-stone-100 block">All .md</span>
                <span className="text-[10px] text-stone-500">Notes &amp; Logs</span>
              </div>

              <div className="p-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <Flame className="w-3.5 h-3.5 mx-auto text-amber-500 mb-1" />
                <span className="font-bold text-stone-900 dark:text-stone-100 block">
                  {currentStreak}d Streak
                </span>
                <span className="text-[10px] text-stone-500">{loggedDaysCount} days logged</span>
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {/* TAB 1: EXPORT */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed space-y-2">
                <p>
                  Instead of juggling multiple loose files, this exports a <strong>single compressed .ZIP archive</strong> containing everything with zero chance of missing files:
                </p>

                <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-950/40 border border-stone-200 dark:border-stone-800 space-y-1.5 text-[11px]">
                  <div className="flex items-center gap-2 text-stone-800 dark:text-stone-200 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span><strong>All Exercise Media &amp; Videos:</strong> Form cues, diagrams &amp; native clips embedded</span>
                  </div>
                  <div className="flex items-center gap-2 text-stone-800 dark:text-stone-200 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span><strong>Resource Folders:</strong> Stretching, Eye exercises, Height, Mobility collections</span>
                  </div>
                  <div className="flex items-center gap-2 text-stone-800 dark:text-stone-200 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span><strong>Markdown Notes:</strong> Form cues, checklists &amp; standalone readable .md files</span>
                  </div>
                  <div className="flex items-center gap-2 text-stone-800 dark:text-stone-200 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span><strong>Streak &amp; Completion History:</strong> All daily checkoffs &amp; streak tracking records</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 dark:bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-[11px]">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-amber-500" />
                  <span>
                    100% self-contained .zip archive. Transfer via Quick Share, WhatsApp, Google Drive, AirDrop, or USB.
                  </span>
                </div>
              </div>

              {/* Progress bar during export */}
              {isExporting && (
                <div className="p-3.5 rounded-xl bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span className="flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                      <span>{exportStatusText}</span>
                    </span>
                    <span className="font-mono text-amber-600 dark:text-amber-400">
                      {exportProgress}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 transition-all duration-300 rounded-full"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {exportSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{exportStatusText}</span>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleExportZip}
                  disabled={isExporting}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold shadow-md shadow-amber-500/25 transition active:scale-98 disabled:opacity-50"
                >
                  <FileArchive className="w-4 h-4" />
                  <span>
                    {isExporting
                      ? 'Bundling & Compressing ZIP...'
                      : 'Export All-in-One Vault (.zip)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleExportMarkdownSummary}
                  className="flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-300 text-xs font-semibold border border-stone-300 dark:border-stone-700 transition"
                  title="Export all exercise notes & checklists as a readable .md Markdown document"
                >
                  <FileCode className="w-4 h-4 text-amber-500" />
                  <span>Notes (.md)</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportLegacyJson}
                  disabled={isExporting}
                  className="flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-400 text-xs font-medium border border-stone-200 dark:border-stone-800 transition"
                  title="Export raw JSON backup"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Raw JSON</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: TAP OR DRAG-AND-DROP IMPORT */}
          {activeTab === 'import' && (
            <div className="space-y-4">
              <div className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                <p>
                  On your phone or computer, tap below or <strong>drag and drop</strong> the <strong>.zip</strong> archive you exported. Everything (routines, media, folders, notes, and streaks) will unpack and restore in 1 click.
                </p>
              </div>

              {/* File upload trigger box with full drag-and-drop */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".zip,.workoutbackup,.json,.rar,application/zip,application/x-zip-compressed"
                onChange={handleFileSelect}
                className="hidden"
              />

              <div
                onClick={() => !isImporting && fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`p-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition select-none ${
                  isDragging
                    ? 'border-amber-500 bg-amber-500/15 scale-[1.01] shadow-lg shadow-amber-500/10'
                    : isImporting
                    ? 'border-amber-500 bg-amber-500/5'
                    : 'border-stone-300 dark:border-stone-700 hover:border-amber-500 bg-stone-50/50 dark:bg-stone-950/30'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
                  <FileArchive className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {isDragging ? 'Drop Your .ZIP File Right Here' : 'Tap to Browse or Drag & Drop .ZIP Archive'}
                </h4>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-sm">
                  Accepts <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">.zip</span> (recommended all-in-one archive) as well as legacy <span className="font-mono">.workoutbackup</span> / <span className="font-mono">.json</span> files
                </p>
              </div>

              {/* Progress bar during restore */}
              {isImporting && (
                <div className="p-3.5 rounded-xl bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span className="flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                      <span>{importStatusText}</span>
                    </span>
                    <span className="font-mono text-amber-600 dark:text-amber-400">
                      {importProgress}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 transition-all duration-300 rounded-full"
                      style={{ width: `${importProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Success summary card */}
              {importSuccessResult && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs space-y-2.5">
                  <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <span>✓ Complete Vault Restored in 1 Click!</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div className="p-2 rounded-lg bg-white/70 dark:bg-stone-900/60 border border-emerald-200 dark:border-emerald-900/50">
                      <span className="font-bold block text-emerald-900 dark:text-emerald-100">
                        {importSuccessResult.workouts} Exercises
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 text-[10px]">With original media</span>
                    </div>
                    <div className="p-2 rounded-lg bg-white/70 dark:bg-stone-900/60 border border-emerald-200 dark:border-emerald-900/50">
                      <span className="font-bold block text-emerald-900 dark:text-emerald-100">
                        {importSuccessResult.folders} Resource Folders
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 text-[10px]">({importSuccessResult.resources} guide clips)</span>
                    </div>
                    <div className="p-2 rounded-lg bg-white/70 dark:bg-stone-900/60 border border-emerald-200 dark:border-emerald-900/50">
                      <span className="font-bold block text-emerald-900 dark:text-emerald-100">
                        {importSuccessResult.notes} Training Notes
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 text-[10px]">In Markdown format</span>
                    </div>
                    <div className="p-2 rounded-lg bg-white/70 dark:bg-stone-900/60 border border-emerald-200 dark:border-emerald-900/50">
                      <span className="font-bold block text-emerald-900 dark:text-emerald-100">
                        {importSuccessResult.completions} Streak Days
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 text-[10px]">Checkoff history intact</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 pt-1">
                    Your offline IndexedDB database is active and ready to use offline.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/50 flex items-center justify-between text-xs text-stone-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>100% Offline Device Storage</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 font-semibold transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
