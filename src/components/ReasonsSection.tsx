import { useState } from 'react';
import { Heart, Pencil, Plus, Shuffle, Sparkles, Trash2, X } from 'lucide-react';
import type { LoveReason } from '../types/scrapbook';
import { Reveal } from './Reveal';

interface ReasonsSectionProps {
  reasons: LoveReason[];
  onAddReason: (reason: Omit<LoveReason, 'id'>) => void;
  onUpdateReason: (id: string, updates: Partial<LoveReason>) => void;
  onDeleteReason: (id: string) => void;
}

export function ReasonsSection({
  reasons,
  onAddReason,
  onUpdateReason,
  onDeleteReason,
}: ReasonsSectionProps) {
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tag, setTag] = useState('');
  const [text, setText] = useState('');

  const spotlightReason = reasons.find((r) => r.id === spotlightId) || null;

  const pickRandomReason = () => {
    if (reasons.length === 0) return;
    if (reasons.length === 1) {
      setSpotlightId(reasons[0].id);
      return;
    }
    const pool = reasons.filter((r) => r.id !== spotlightId);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setSpotlightId(chosen.id);
  };

  const openAdd = () => {
    setEditingId(null);
    setTag('');
    setText('');
    setModalOpen(true);
  };

  const openEdit = (item: LoveReason) => {
    setEditingId(item.id);
    setTag(item.tag || '');
    setText(item.text);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    if (editingId) {
      onUpdateReason(editingId, {
        tag: tag.trim() || 'Sweet Reason',
        text: text.trim(),
      });
    } else {
      onAddReason({
        tag: tag.trim() || 'Sweet Reason',
        text: text.trim(),
      });
    }
    setModalOpen(false);
  };

  return (
    <section id="reasons" className="section section-cream">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">
              <Heart size={13} fill="currentColor" />
              <span>Little Truths</span>
            </span>
            <h2 className="section-title">
              Reasons Why I <em>Love You</em>
            </h2>
            <p className="section-subtitle">
              A growing collection of all the big and quiet reasons I adore Princess Mae Eden Marquez.
            </p>
            <div className="section-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={pickRandomReason}
                disabled={reasons.length === 0}
              >
                <Shuffle size={15} />
                <span>Reveal a Random Reason</span>
              </button>
              <button type="button" className="btn btn-soft" onClick={openAdd}>
                <Plus size={16} />
                <span>Add a Reason</span>
              </button>
            </div>
          </div>

          {spotlightReason && (
            <div key={spotlightReason.id} className="reason-spotlight">
              <span className="section-eyebrow" style={{ marginBottom: '0.4rem' }}>
                <Sparkles size={13} />
                <span>{spotlightReason.tag || 'Chosen For You'}</span>
              </span>
              <p className="reason-spotlight-quote">“{spotlightReason.text}”</p>
            </div>
          )}

          <div className="reasons-grid">
            {reasons.map((reason, idx) => (
              <article
                key={reason.id}
                className={`reason-card ${reason.id === spotlightId ? 'is-highlighted' : ''}`}
              >
                <div>
                  <div className="reason-card-top">
                    <span className="reason-number">{String(idx + 1).padStart(2, '0')}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      {reason.tag && <span className="reason-tag">{reason.tag}</span>}
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit reason"
                        aria-label="Edit reason"
                        onClick={() => openEdit(reason)}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        title="Delete reason"
                        aria-label="Delete reason"
                        onClick={() => onDeleteReason(reason.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <p className="reason-text" style={{ marginTop: '0.75rem' }}>
                    {reason.text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reason-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="reason-modal-title" className="modal-title">
                {editingId ? 'Edit Reason' : 'Add a New Reason'}
              </h3>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="reason-tag-input" className="form-label">
                  Short Label (optional)
                </label>
                <input
                  id="reason-tag-input"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Your Kindness, Your Eyes, Late Nights"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="reason-text-input" className="form-label">
                  Why I Love You
                </label>
                <textarea
                  id="reason-text-input"
                  className="form-textarea"
                  placeholder="Write another reason you adore Princess Mae..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  required
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Save Changes' : 'Add Reason'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
