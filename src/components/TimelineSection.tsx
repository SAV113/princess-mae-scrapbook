import { useState } from 'react';
import { CalendarHeart, Heart, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { TimelineMoment } from '../types/scrapbook';
import { Reveal } from './Reveal';

interface TimelineSectionProps {
  timeline: TimelineMoment[];
  onAddMoment: (moment: Omit<TimelineMoment, 'id'>) => void;
  onUpdateMoment: (id: string, updates: Partial<TimelineMoment>) => void;
  onDeleteMoment: (id: string) => void;
}

export function TimelineSection({
  timeline,
  onAddMoment,
  onUpdateMoment,
  onDeleteMoment,
}: TimelineSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dateLabel, setDateLabel] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const openAdd = () => {
    setEditingId(null);
    setDateLabel('');
    setTitle('');
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (item: TimelineMoment) => {
    setEditingId(item.id);
    setDateLabel(item.dateLabel);
    setTitle(item.title);
    setDescription(item.description);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateLabel.trim() || !title.trim() || !description.trim()) return;

    if (editingId) {
      onUpdateMoment(editingId, {
        dateLabel: dateLabel.trim(),
        title: title.trim(),
        description: description.trim(),
      });
    } else {
      onAddMoment({
        dateLabel: dateLabel.trim(),
        title: title.trim(),
        description: description.trim(),
      });
    }
    setModalOpen(false);
  };

  return (
    <section id="timeline" className="section section-blush">
      <div className="container-narrow">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">
              <CalendarHeart size={13} />
              <span>Chapter by Chapter</span>
            </span>
            <h2 className="section-title">
              Our <em>Timeline</em>
            </h2>
            <p className="section-subtitle">
              Every milestone, date, and quiet turning point that made our story ours.
            </p>
            <div className="section-actions">
              <button type="button" className="btn btn-primary" onClick={openAdd}>
                <Plus size={16} />
                <span>Add Special Moment</span>
              </button>
            </div>
          </div>

          <div className="timeline-list">
            {timeline.map((moment) => (
              <div
                key={moment.id}
                className={`timeline-item ${moment.isFoundational ? 'is-foundational' : ''}`}
              >
                <div className="timeline-node" aria-hidden="true">
                  <Heart size={16} fill="currentColor" strokeWidth={1.6} />
                </div>

                <article className="timeline-card">
                  <div className="timeline-card-top">
                    <span className="timeline-date">{moment.dateLabel}</span>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit moment"
                        aria-label={`Edit moment ${moment.title}`}
                        onClick={() => openEdit(moment)}
                      >
                        <Pencil size={13} />
                      </button>
                      {!moment.isFoundational && (
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          title="Delete moment"
                          aria-label={`Delete moment ${moment.title}`}
                          onClick={() => onDeleteMoment(moment.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="timeline-title">{moment.title}</h3>
                  <p className="timeline-desc">{moment.description}</p>
                </article>
              </div>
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
            aria-labelledby="timeline-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="timeline-modal-title" className="modal-title">
                {editingId ? 'Edit Milestone' : 'Add a Timeline Moment'}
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
                <label htmlFor="tl-date" className="form-label">
                  Date or Chapter Label
                </label>
                <input
                  id="tl-date"
                  type="text"
                  className="form-input"
                  placeholder="e.g., December 14 or First Trip Together"
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="tl-title" className="form-label">
                  Moment Title
                </label>
                <input
                  id="tl-title"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Our First Movie Night"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="tl-desc" className="form-label">
                  Description
                </label>
                <textarea
                  id="tl-desc"
                  className="form-textarea"
                  placeholder="Write what happened and why this moment means so much..."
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
                  {editingId ? 'Save Changes' : 'Add to Timeline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
