import { useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
  onExportBackup: () => Promise<void>;
  onImportBackup: (file: File) => Promise<void>;
  onResetDefaults: () => void;
}

export function BackupModal({
  open,
  onClose,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleImportFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      await onImportBackup(file);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="backup-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 id="backup-modal-title" className="modal-title">
            Scrapbook Backup &amp; Keepsake Capsule
          </h3>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <p style={{ marginTop: 0, color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
          All your uploaded photos, letters, dates, reasons, and dreams automatically stay saved after refreshing. You can also export a complete keepsake file to back up or move everything to another computer.
        </p>

        <div className="form-grid" style={{ marginTop: '1.25rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onExportBackup();
              } finally {
                setBusy(false);
              }
            }}
          >
            <Download size={16} />
            <span>{busy ? 'Preparing Keepsake...' : 'Export Complete Keepsake (.json)'}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              void handleImportFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            className="btn btn-soft"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} />
            <span>Import / Restore from Backup (.json)</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={15} />
              <span>Restore Original Starter Template</span>
            </button>
          ) : (
            <div
              style={{
                border: '1px solid rgba(180, 54, 74, 0.3)',
                background: '#fdf0f2',
                borderRadius: 12,
                padding: '0.9rem',
              }}
            >
              <p style={{ margin: '0 0 0.7rem', fontSize: '0.88rem', color: '#8f293a' }}>
                This replaces your current photos, letters, and edits with the starter template. Export a backup first if you want to keep them.
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                    onClose();
                  }}
                >
                  Confirm Restore
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
