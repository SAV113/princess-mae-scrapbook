import { Download, Heart } from 'lucide-react';
import type { StorageBackend } from '../lib/storage';
import { Reveal } from './Reveal';

interface FinalSectionProps {
  storageBackend: StorageBackend;
  onOpenBackup: () => void;
}

export function FinalSection({ storageBackend, onOpenBackup }: FinalSectionProps) {
  return (
    <footer className="final-section">
      <div className="container">
        <Reveal>
          <div className="final-card">
            <span className="section-eyebrow">
              <Heart size={13} fill="currentColor" />
              <span>Always &amp; Forever</span>
            </span>

            <blockquote className="final-message-quote">
              Among all the beautiful things in this world, you&apos;re still my favorite. I can&apos;t wait to create more memories with you. I love you, Princess Mae. ❤️
            </blockquote>

            <p className="final-signature">Forever yours, Benjamin</p>
          </div>

          <div className="footer-bar">
            <span>
              Made with love for Princess Mae Eden Marquez •{' '}
              {storageBackend === 'supabase'
                ? 'Saved live in Supabase cloud'
                : storageBackend === 'local-disk'
                  ? 'Saved locally on disk & browser'
                  : 'Saved persistently in browser storage'}
            </span>

            <div className="footer-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenBackup}>
                <Download size={14} />
                <span>Backup / Restore Memories</span>
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
