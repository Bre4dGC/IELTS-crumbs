import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Download, Upload } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import {
  collectIeltsBackup,
  getTodayDateInput,
  validateBackupPayload,
} from './dashboardUtils';

const IMPORT_NOTICE_KEY = 'ielts_backup_import_notice';

export function BackupControls() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const notice = window.sessionStorage.getItem(IMPORT_NOTICE_KEY);
      if (notice) {
        window.sessionStorage.removeItem(IMPORT_NOTICE_KEY);
        setStatusMessage(notice);
      }
    } catch {
      // Ignore sessionStorage access errors
    }
  }, []);

  const handleExport = () => {
    setErrorMessage(null);
    const payload = collectIeltsBackup();
    const filename = `ielts-backup-${getTodayDateInput()}.json`;
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setStatusMessage(`Exported backup to ${filename}.`);
  };

  const handleTriggerImport = () => {
    setErrorMessage(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);

    let parsed: unknown;
    try {
      const text = await file.text();
      parsed = JSON.parse(text);
    } catch {
      setErrorMessage('Could not parse file. Please select a valid JSON backup.');
      return;
    }

    const result = validateBackupPayload(parsed);
    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    try {
      const entries = Object.entries(result.entries);
      for (const [key, value] of entries) {
        window.localStorage.setItem(key, JSON.stringify(value));
      }

      window.sessionStorage.setItem(
        IMPORT_NOTICE_KEY,
        `Imported ${entries.length} data ${entries.length === 1 ? 'section' : 'sections'} successfully.`,
      );
      window.location.reload();
    } catch {
      setErrorMessage('Failed to write imported data to localStorage.');
    }
  };

  return (
    <div className="space-y-3 border-t border-slate-200 pt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-900">Local backup</p>
          <p className="text-[13px] text-slate-600">
            Export or restore your browser study data as JSON. API keys are excluded.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export (.json)
          </Button>

          <Button variant="secondary" size="sm" onClick={handleTriggerImport}>
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Import (.json)
          </Button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Import backup JSON file"
      />

      {statusMessage && (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-[13px] text-emerald-800"
        >
          {statusMessage}
        </p>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-[13px] text-rose-700"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}
