import { useState } from 'react';
import { Gift, Heart, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import type { SurpriseNote } from '../types/scrapbook';
import { Reveal } from './Reveal';

interface SurpriseSectionProps {
  surprises: SurpriseNote[];
  onAddSurprise: (note: Omit<SurpriseNote, 'id'>) => void;
  onUpdateSurprise: (id: string, updates: Partial<SurpriseNote>) => void;
  onDeleteSurprise: (id: string) => void;
}

export function SurpriseSection({
  surprises,
  onAddSurprise,
  onUpdateSurprise,
  onDeleteSurprise,
}: SurpriseSectionProps) {
  const [revealed, setRevealed] = useState<SurpriseNote | null>(null);
  const [revealCount, setRevealCount] = useState(0);
  const [manageOpen, setManageOpen] = useState(false);
  const [newMood, setNewMood] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const revealRandom = () => {
    if (surprises.length === 0) return;
    let next: SurpriseNote;
    if (surprises.length === 1) {
      next = surprises[0];
    } else {
      const pool = surprises.filter((s) => s.id !== revealed?.id);
      next = pool[Math.floor(Math.random() * pool.length)];
    }
    setRevealed(next);
    setRevealCount((c) => c + 1);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    if (editingId) {
      onUpdateSurprise(editingId, {
        mood: newMood.trim() || 'Sweet Note',
        message: newMessage.trim(),
      });
      if (revealed?.id === editingId) {
        setRevealed({
          id: editingId,
          mood: newMood.trim() || 'Sweet Note',
          message: newMessage.trim(),
        });
      }
      setEditingId(null);
    } else {
      onAddSurprise({
        mood: newMood.trim() || 'Sweet Note',
        message: newMessage.trim(),
      });
    }

    setNewMood('');
    setNewMessage('');
  };

  const startEdit = (note: SurpriseNote) => {
    setEditingId(note.id);
    setNewMood(note.mood || '');
    setNewMessage(note.message);
  };

  return (
    <section id="surprise" className="section">
      <div className="container">
        <Reveal>
          <div className="surprise-sanctuary">
            <span className="section-eyebrow">
              <Gift size={13} />
              <span>Special Surprise</span>
            </span>
            <h2 className="section-title">
              Open When You <em>Miss Me</em>
            </h2>
            <p className="section-subtitle" style={{ maxWidth: 520, margin: '0 auto 1.65rem' }}>
              Whenever we are apart or you just need a gentle reminder of how loved you are, tap below for a sweet note from Benjamin.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={revealRandom}
                disabled={surprises.length === 0}
              >
                <Heart size={16} fill="currentColor" />
                <span>{revealed ? 'Open Another Message' : 'Open When You Miss Me'}</span>
              </button>

              <button
                type="button"
                className="btn btn-soft"
                onClick={() => setManageOpen(true)}
              >
                <Pencil size={14} />
                <span>Edit Notes ({surprises.length})</span>
              </button>
            </div>

            {revealed && (
              <div key={`${revealed.id}-${revealCount}`} className="surprise-note-card">
                <span className="section-eyebrow" style={{ marginBottom: 0 }}>
                  <Sparkles size={13} />
                  <span>{revealed.mood || 'From Benjamin'}</span>
                </span>
                <p className="surprise-note-message">“{revealed.message}”</p>
              </div>
            )}
          </div>
        </Reveal>
      </div>

      {manageOpen && (
        <div className="modal-backdrop" onClick={() => setManageOpen(false)}>
          <div
            className="modal-panel"
            style={{ width: 'min(640px, 100%)' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="surprise-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="surprise-modal-title" className="modal-title">
                Sweet Surprise Messages
              </h3>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setManageOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSaveNote}>
              <div className="form-field">
                <label htmlFor="surprise-mood" className="form-label">
                  Note Label (optional)
                </label>
                <input
                  id="surprise-mood"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Warm Hug, Sweet Reminder, Late Night Note"
                  value={newMood}
                  onChange={(e) => setNewMood(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="surprise-msg" className="form-label">
                  {editingId ? 'Update Message' : 'Add a New Sweet Message'}
                </label>
                <textarea
                  id="surprise-msg"
                  className="form-textarea"
                  style={{ minHeight: 88 }}
                  placeholder="Write a comforting or romantic surprise note for Princess Mae..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setEditingId(null);
                      setNewMood('');
                      setNewMessage('');
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={14} />
                  <span>{editingId ? 'Save Note' : 'Add Sweet Note'}</span>
                </button>
              </div>
            </form>

            <div
              style={{
                marginTop: '1.5rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--border-beige)',
                display: 'grid',
                gap: '0.75rem',
              }}
            >
              {surprises.map((note) => (
                <div
                  key={note.id}
                  style={{
                    background: '#fff',
                    border: '1px solid var(--border-beige)',
                    borderRadius: 12,
                    padding: '0.85rem 1rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    {note.mood && (
                      <span className="reason-tag" style={{ marginBottom: '0.35rem', display: 'inline-block' }}>
                        {note.mood}
                      </span>
                    )}
                    <p style={{ margin: 0, fontSize: '0.92rem' }}>{note.message}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Edit surprise note"
                      onClick={() => startEdit(note)}
                    >
                      <Pencil size={13} />
                    </button>
                    {surprises.length > 1 && (
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        aria-label="Delete surprise note"
                        onClick={() => onDeleteSurprise(note.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
