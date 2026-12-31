import { useEffect, useState } from 'react';
import {
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatReadableDate, getPhilippinesTodayIso } from '../lib/dateCounter';
import type { MemoryItem } from '../types/scrapbook';
import { Reveal } from './Reveal';

interface MemoriesSectionProps {
  memories: MemoryItem[];
  onUploadImage: (file: File) => Promise<string>;
  onAddMemory: (item: Omit<MemoryItem, 'id' | 'createdAt'>) => void;
  onUpdateMemory: (id: string, updates: Partial<MemoryItem>) => void;
  onDeleteMemory: (id: string) => void;
}

interface MemoryFormState {
  id?: string;
  imageUrl: string;
  caption: string;
  date: string;
  note: string;
}

export function MemoriesSection({
  memories,
  onUploadImage,
  onAddMemory,
  onUpdateMemory,
  onDeleteMemory,
}: MemoriesSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MemoryItem | null>(null);

  const todayIso = getPhilippinesTodayIso();
  const [form, setForm] = useState<MemoryFormState>({
    imageUrl: '',
    caption: '',
    date: todayIso,
    note: '',
  });

  const lightboxIndex = lightboxId ? memories.findIndex((m) => m.id === lightboxId) : -1;
  const activeLightbox = lightboxIndex >= 0 ? memories[lightboxIndex] : null;

  useEffect(() => {
    if (!activeLightbox) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxId(null);
      if (e.key === 'ArrowRight' && memories.length > 1) {
        const next = memories[(lightboxIndex + 1) % memories.length];
        setLightboxId(next.id);
      }
      if (e.key === 'ArrowLeft' && memories.length > 1) {
        const prev = memories[(lightboxIndex - 1 + memories.length) % memories.length];
        setLightboxId(prev.id);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeLightbox, lightboxIndex, memories]);

  const openAddModal = () => {
    setFormError('');
    setForm({
      imageUrl: '',
      caption: '',
      date: todayIso,
      note: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (item: MemoryItem) => {
    setFormError('');
    setForm({
      id: item.id,
      imageUrl: item.imageUrl,
      caption: item.caption,
      date: item.date,
      note: item.note || '',
    });
    setModalOpen(true);
  };

  const handleImageFile = async (file?: File) => {
    if (!file || !file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (JPG, PNG, WebP, or GIF).');
      return;
    }
    setFormError('');
    setIsUploading(true);
    try {
      const url = await onUploadImage(file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } catch {
      setFormError('Could not process this image. Please try another photo.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.imageUrl) {
      setFormError('Please upload a picture first.');
      return;
    }
    if (!form.caption.trim()) {
      setFormError('Please add a sweet caption for this memory.');
      return;
    }

    if (form.id) {
      onUpdateMemory(form.id, {
        imageUrl: form.imageUrl,
        caption: form.caption.trim(),
        date: form.date.trim() || todayIso,
        note: form.note.trim(),
        isPlaceholder: false,
      });
    } else {
      onAddMemory({
        imageUrl: form.imageUrl,
        caption: form.caption.trim(),
        date: form.date.trim() || todayIso,
        note: form.note.trim(),
        isPlaceholder: false,
      });
    }
    setModalOpen(false);
  };

  return (
    <section id="memories" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">
              <Camera size={13} />
              <span>Polaroid Scrapbook</span>
            </span>
            <h2 className="section-title">
              Our <em>Memories</em>
            </h2>
            <p className="section-subtitle">
              Little snapshots of us — click any Polaroid to view full size, or upload new favorites anytime.
            </p>
            <div className="section-actions">
              <button type="button" className="btn btn-primary" onClick={openAddModal}>
                <Plus size={16} />
                <span>Upload Memory</span>
              </button>
            </div>
          </div>

          {memories.length === 0 ? (
            <div
              className="counter-card"
              style={{ textAlign: 'center', maxWidth: 560, margin: '0 auto' }}
            >
              <ImagePlus size={36} color="#c86d80" style={{ margin: '0 auto 0.75rem' }} />
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', margin: '0 0 0.4rem' }}>
                Your Gallery Awaits
              </h3>
              <p className="section-subtitle" style={{ marginBottom: '1.25rem' }}>
                Upload your first photo together with a caption and date to start your Polaroid wall.
              </p>
              <button type="button" className="btn btn-primary" onClick={openAddModal}>
                <Upload size={15} />
                <span>Add First Photo</span>
              </button>
            </div>
          ) : (
            <div className="memories-masonry">
              {memories.map((item) => (
                <article key={item.id} className="polaroid-card">
                  <div
                    className="polaroid-media-wrap"
                    onClick={() => setLightboxId(item.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`View full size photo: ${item.caption}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setLightboxId(item.id);
                      }
                    }}
                  >
                    <img src={item.imageUrl} alt={item.caption} className="polaroid-img" loading="lazy" />
                  </div>

                  <div className="polaroid-card-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      title="Edit memory"
                      aria-label={`Edit memory ${item.caption}`}
                      onClick={() => openEditModal(item)}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      title="Delete memory"
                      aria-label={`Delete memory ${item.caption}`}
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="polaroid-body">
                    <div className="polaroid-date">
                      <Calendar size={12} />
                      <span>{formatReadableDate(item.date)}</span>
                    </div>
                    <p className="polaroid-caption">{item.caption}</p>
                    {item.note && <p className="polaroid-note">{item.note}</p>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </Reveal>
      </div>

      {/* Add / Edit Memory Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="memory-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="memory-modal-title" className="modal-title">
                {form.id ? 'Edit Memory' : 'Add a New Memory'}
              </h3>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSubmit}>
              <div
                className={`upload-dropzone ${isDragging ? 'is-dragging' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void handleImageFile(e.dataTransfer.files?.[0]);
                }}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    void handleImageFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                  aria-label="Upload memory photo"
                />
                {form.imageUrl ? (
                  <>
                    <img
                      src={form.imageUrl}
                      alt="Memory preview"
                      style={{
                        maxHeight: 200,
                        borderRadius: 10,
                        objectFit: 'cover',
                        marginBottom: '0.35rem',
                      }}
                    />
                    <span style={{ fontSize: '0.84rem', color: 'var(--rose-deep)', fontWeight: 500 }}>
                      {isUploading ? 'Processing photo...' : 'Click or drag here to replace photo'}
                    </span>
                  </>
                ) : (
                  <>
                    <Upload size={26} color="#9c4356" />
                    <strong style={{ fontSize: '0.94rem' }}>
                      {isUploading ? 'Processing your photo...' : 'Click to upload or drop a photo'}
                    </strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      Supports JPG, PNG, WebP &amp; GIF
                    </span>
                  </>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="memory-caption" className="form-label">
                  Photo Caption
                </label>
                <input
                  id="memory-caption"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Sunset coffee date with my favorite smile"
                  value={form.caption}
                  onChange={(e) => setForm((prev) => ({ ...prev, caption: e.target.value }))}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="memory-date" className="form-label">
                  Date
                </label>
                <input
                  id="memory-date"
                  type="date"
                  className="form-input"
                  value={/^\d{4}-\d{2}-\d{2}$/.test(form.date) ? form.date : todayIso}
                  onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="memory-note" className="form-label">
                  Sweet Note (optional)
                </label>
                <textarea
                  id="memory-note"
                  className="form-textarea"
                  style={{ minHeight: 82 }}
                  placeholder="A little detail you never want to forget about this day..."
                  value={form.note}
                  onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                />
              </div>

              {formError && (
                <p style={{ margin: 0, fontSize: '0.86rem', color: '#b4364a' }}>{formError}</p>
              )}

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isUploading}>
                  {form.id ? 'Save Changes' : 'Save Memory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full-Size Lightbox */}
      {activeLightbox && (
        <div className="modal-backdrop" onClick={() => setLightboxId(null)}>
          <div
            className="lightbox-panel"
            role="dialog"
            aria-modal="true"
            aria-label={activeLightbox.caption}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lightbox-img-box">
              <img src={activeLightbox.imageUrl} alt={activeLightbox.caption} />
            </div>

            <div className="lightbox-meta">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="polaroid-date">
                    <Calendar size={13} />
                    <span>{formatReadableDate(activeLightbox.date)}</span>
                  </span>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Close full-size view"
                    onClick={() => setLightboxId(null)}
                  >
                    <X size={16} />
                  </button>
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-hand)',
                    fontSize: '1.85rem',
                    lineHeight: 1.2,
                    margin: '0.75rem 0 0.6rem',
                  }}
                >
                  {activeLightbox.caption}
                </h3>

                {activeLightbox.note && (
                  <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.95rem' }}>
                    {activeLightbox.note}
                  </p>
                )}
              </div>

              <div>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => {
                      const item = activeLightbox;
                      setLightboxId(null);
                      openEditModal(item);
                    }}
                  >
                    <Pencil size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      const item = activeLightbox;
                      setLightboxId(null);
                      setDeleteTarget(item);
                    }}
                  >
                    <Trash2 size={13} />
                    <span>Delete</span>
                  </button>
                </div>

                <div className="lightbox-nav">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={memories.length <= 1}
                    onClick={() => {
                      const prev = memories[(lightboxIndex - 1 + memories.length) % memories.length];
                      setLightboxId(prev.id);
                    }}
                  >
                    <ChevronLeft size={15} />
                    <span>Previous</span>
                  </button>
                  <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    {lightboxIndex + 1} / {memories.length}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={memories.length <= 1}
                    onClick={() => {
                      const next = memories[(lightboxIndex + 1) % memories.length];
                      setLightboxId(next.id);
                    }}
                  >
                    <span>Next</span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div
            className="modal-panel"
            style={{ width: 'min(420px, 100%)' }}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 className="modal-title" style={{ fontSize: '1.45rem' }}>
                Remove This Photo?
              </h3>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setDeleteTarget(null)}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
              Are you sure you want to remove “{deleteTarget.caption}” from your memories gallery?
            </p>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>
                Keep Photo
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onDeleteMemory(deleteTarget.id);
                  setDeleteTarget(null);
                }}
              >
                Delete Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
