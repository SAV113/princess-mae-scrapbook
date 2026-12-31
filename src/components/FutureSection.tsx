import { useState } from 'react';
import { Check, Compass, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { FutureDream } from '../types/scrapbook';
import { Reveal } from './Reveal';

interface FutureSectionProps {
  dreams: FutureDream[];
  onAddDream: (dream: Omit<FutureDream, 'id'>) => void;
  onUpdateDream: (id: string, updates: Partial<FutureDream>) => void;
  onDeleteDream: (id: string) => void;
}

const CATEGORIES: Array<'All' | FutureDream['category']> = [
  'All',
  'Dates',
  'Travels',
  'Anniversaries',
  'Memories',
  'Dreams',
];

export function FutureSection({
  dreams,
  onAddDream,
  onUpdateDream,
  onDeleteDream,
}: FutureSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | FutureDream['category']>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FutureDream['category']>('Dates');

  const filtered =
    activeCategory === 'All'
      ? dreams
      : dreams.filter((d) => d.category === activeCategory);

  const openAdd = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('Dates');
    setModalOpen(true);
  };

  const openEdit = (dream: FutureDream) => {
    setEditingId(dream.id);
    setTitle(dream.title);
    setDescription(dream.description);
    setCategory(dream.category);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    if (editingId) {
      onUpdateDream(editingId, {
        title: title.trim(),
        description: description.trim(),
        category,
      });
    } else {
      onAddDream({
        title: title.trim(),
        description: description.trim(),
        category,
        completed: false,
      });
    }
    setModalOpen(false);
  };

  return (
    <section id="future" className="section section-beige">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">
              <Compass size={13} />
              <span>Always Ahead</span>
            </span>
            <h2 className="section-title">
              Our <em>Future</em>
            </h2>
            <p className="section-subtitle">
              Dates, travels, anniversaries, and lifelong memories I cannot wait to share with you.
            </p>
            <div className="section-actions">
              <button type="button" className="btn btn-primary" onClick={openAdd}>
                <Plus size={16} />
                <span>Add New Dream</span>
              </button>
            </div>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Filter future dreams">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`filter-pill ${activeCategory === cat ? 'is-active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="dreams-grid">
            {filtered.map((dream) => (
              <article
                key={dream.id}
                className={`dream-card ${dream.completed ? 'is-completed' : ''}`}
              >
                <div className="dream-top">
                  <button
                    type="button"
                    className="dream-check-btn"
                    onClick={() => onUpdateDream(dream.id, { completed: !dream.completed })}
                    aria-pressed={dream.completed}
                    title={dream.completed ? 'Experienced together!' : 'Mark as experienced together'}
                  >
                    <span className="dream-check-circle">
                      <Check size={14} strokeWidth={2.5} />
                    </span>
                    <span className="reason-tag">{dream.category}</span>
                  </button>

                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Edit dream"
                      aria-label={`Edit dream ${dream.title}`}
                      onClick={() => openEdit(dream)}
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      title="Delete dream"
                      aria-label={`Delete dream ${dream.title}`}
                      onClick={() => onDeleteDream(dream.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <h3
                  className="dream-title"
                  style={{
                    textDecoration: dream.completed ? 'none' : 'none',
                    color: dream.completed ? 'var(--rose-deep)' : 'var(--ink-primary)',
                  }}
                >
                  {dream.title}
                </h3>
                <p className="dream-desc">{dream.description}</p>
                {dream.completed && (
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--rose-deep)' }}>
                    ✓ Memory unlocked together
                  </span>
                )}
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
            aria-labelledby="dream-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="dream-modal-title" className="modal-title">
                {editingId ? 'Edit Dream' : 'Add a Future Dream'}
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
                <label htmlFor="dream-cat" className="form-label">
                  Category
                </label>
                <select
                  id="dream-cat"
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FutureDream['category'])}
                >
                  <option value="Dates">Dates</option>
                  <option value="Travels">Travels</option>
                  <option value="Anniversaries">Anniversaries</option>
                  <option value="Memories">Memories</option>
                  <option value="Dreams">Dreams</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="dream-title" className="form-label">
                  Dream Title
                </label>
                <input
                  id="dream-title"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Watching fireworks together on New Year's Eve"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="dream-desc" className="form-label">
                  What We&apos;ll Do
                </label>
                <textarea
                  id="dream-desc"
                  className="form-textarea"
                  placeholder="Describe the experience you want to share with Princess Mae..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Save Changes' : 'Add Dream'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
