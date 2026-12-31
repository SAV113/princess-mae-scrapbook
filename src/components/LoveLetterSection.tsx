import { useState } from 'react';
import { Feather, Heart, Mail, MailOpen, Pencil, Plus, Trash2, X } from 'lucide-react';
import { formatReadableDate } from '../lib/dateCounter';
import type { LoveLetter } from '../types/scrapbook';
import { Reveal } from './Reveal';

interface LoveLetterSectionProps {
  letters: LoveLetter[];
  activeLetterId: string;
  onSelectLetter: (id: string) => void;
  onUpdateLetter: (id: string, updates: Partial<LoveLetter>) => void;
  onAddLetter: (letter: Omit<LoveLetter, 'id' | 'updatedAt'>) => void;
  onDeleteLetter: (id: string) => void;
}

export function LoveLetterSection({
  letters,
  activeLetterId,
  onSelectLetter,
  onUpdateLetter,
  onAddLetter,
  onDeleteLetter,
}: LoveLetterSectionProps) {
  const [isOpened, setIsOpened] = useState(false);
  const [isAnimatingOpen, setIsAnimatingOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<'edit' | 'new'>('edit');

  const activeLetter = letters.find((l) => l.id === activeLetterId) || letters[0];

  const [title, setTitle] = useState('');
  const [greeting, setGreeting] = useState('');
  const [body, setBody] = useState('');
  const [closing, setClosing] = useState('');
  const [signature, setSignature] = useState('');

  const handleOpenEnvelope = () => {
    if (isOpened || isAnimatingOpen) return;
    setIsAnimatingOpen(true);
    window.setTimeout(() => {
      setIsOpened(true);
      setIsAnimatingOpen(false);
    }, 520);
  };

  const openEditModal = () => {
    if (!activeLetter) return;
    setEditorMode('edit');
    setTitle(activeLetter.title);
    setGreeting(activeLetter.greeting);
    setBody(activeLetter.body);
    setClosing(activeLetter.closing);
    setSignature(activeLetter.signature);
    setEditorOpen(true);
  };

  const openNewModal = () => {
    setEditorMode('new');
    setTitle('Another Note for Princess Mae');
    setGreeting('My Dearest Princess Mae,');
    setBody('');
    setClosing('Forever yours,');
    setSignature('Benjamin ❤️');
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    if (editorMode === 'edit' && activeLetter) {
      onUpdateLetter(activeLetter.id, {
        title: title.trim() || 'A Letter For You',
        greeting: greeting.trim() || 'My Dearest Princess Mae,',
        body: body.trim(),
        closing: closing.trim() || 'Forever yours,',
        signature: signature.trim() || 'Benjamin ❤️',
      });
    } else {
      onAddLetter({
        title: title.trim() || 'A New Letter',
        greeting: greeting.trim() || 'My Dearest Princess Mae,',
        body: body.trim(),
        closing: closing.trim() || 'Forever yours,',
        signature: signature.trim() || 'Benjamin ❤️',
      });
      setIsOpened(true);
    }

    setEditorOpen(false);
  };

  return (
    <section id="letter" className="section">
      <div className="container-narrow">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">
              <Mail size={13} />
              <span>Sealed With Love</span>
            </span>
            <h2 className="section-title">
              A Letter <em>For You.</em>
            </h2>
            <p className="section-subtitle">
              Tap the wax-sealed envelope to read my letter — or write a fresh one whenever your heart wants to say more.
            </p>
          </div>

          <div className="envelope-stage">
            {!isOpened ? (
              <>
                <div
                  className={`envelope-wrapper ${isAnimatingOpen ? 'is-opening' : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-label="Open love letter envelope"
                  onClick={handleOpenEnvelope}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenEnvelope();
                    }
                  }}
                >
                  <div className="envelope-body">
                    <div className="envelope-stamp">NOV 21 ♥</div>
                    <div className="envelope-flap" />
                    <div className="envelope-pocket-left" />
                    <div className="envelope-pocket-right" />
                    <div className="envelope-pocket-bottom" />

                    <div className="envelope-wax-seal" aria-hidden="true">
                      <Heart size={24} fill="currentColor" strokeWidth={1.6} />
                    </div>

                    <div className="envelope-address">
                      <span className="envelope-to">For Princess Mae Eden Marquez</span>
                      <span className="envelope-hint">Click to break seal &amp; read</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', justifyContent: 'center' }}>
                  <button type="button" className="btn btn-primary" onClick={handleOpenEnvelope}>
                    <MailOpen size={16} />
                    <span>Open Letter</span>
                  </button>
                  <button type="button" className="btn btn-soft" onClick={openEditModal}>
                    <Pencil size={15} />
                    <span>Edit Message</span>
                  </button>
                </div>
              </>
            ) : (
              activeLetter && (
                <article className="letter-paper">
                  <div className="letter-tabs">
                    <div className="letter-pill-list">
                      {letters.map((letter) => (
                        <button
                          key={letter.id}
                          type="button"
                          className={`letter-pill ${letter.id === activeLetter.id ? 'is-active' : ''}`}
                          onClick={() => onSelectLetter(letter.id)}
                        >
                          {letter.title}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="letter-pill"
                        onClick={openNewModal}
                        title="Write a new letter"
                      >
                        <Plus size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> New Letter
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      <button type="button" className="btn btn-soft btn-sm" onClick={openEditModal}>
                        <Pencil size={13} />
                        <span>Edit</span>
                      </button>
                      {letters.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => onDeleteLetter(activeLetter.id)}
                          title="Delete this letter"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setIsOpened(false)}
                      >
                        Fold Envelope
                      </button>
                    </div>
                  </div>

                  <p className="letter-greeting">{activeLetter.greeting}</p>
                  <p className="letter-body">{activeLetter.body}</p>

                  <div className="letter-signoff">
                    <p className="letter-closing">{activeLetter.closing}</p>
                    <p className="letter-signature">{activeLetter.signature}</p>
                    <p
                      style={{
                        margin: '0.5rem 0 0',
                        fontSize: '0.76rem',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      Written / updated {formatReadableDate(activeLetter.updatedAt)}
                    </p>
                  </div>
                </article>
              )
            )}
          </div>
        </Reveal>
      </div>

      {editorOpen && (
        <div className="modal-backdrop" onClick={() => setEditorOpen(false)}>
          <div
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="letter-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="letter-modal-title" className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Feather size={20} color="#9c4356" />
                <span>{editorMode === 'new' ? 'Write a New Letter' : 'Edit Love Letter'}</span>
              </h3>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setEditorOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSave}>
              <div className="form-field">
                <label htmlFor="letter-title-input" className="form-label">
                  Letter Title (Tab Name)
                </label>
                <input
                  id="letter-title-input"
                  type="text"
                  className="form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="letter-greeting-input" className="form-label">
                  Greeting
                </label>
                <input
                  id="letter-greeting-input"
                  type="text"
                  className="form-input"
                  value={greeting}
                  onChange={(e) => setGreeting(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="letter-body-input" className="form-label">
                  Your Personal Message
                </label>
                <textarea
                  id="letter-body-input"
                  className="form-textarea"
                  style={{ minHeight: 190 }}
                  placeholder="Write straight from your heart to Princess Mae..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="letter-closing-input" className="form-label">
                    Closing Line
                  </label>
                  <input
                    id="letter-closing-input"
                    type="text"
                    className="form-input"
                    value={closing}
                    onChange={(e) => setClosing(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="letter-sig-input" className="form-label">
                    Signature
                  </label>
                  <input
                    id="letter-sig-input"
                    type="text"
                    className="form-input"
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setEditorOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Letter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
