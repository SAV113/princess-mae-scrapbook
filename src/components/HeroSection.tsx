import { useRef, useState } from 'react';
import { ArrowDown, Camera, Check, Heart, Pencil, Sparkles, Trash2, Upload } from 'lucide-react';
import type { HeroSettings } from '../types/scrapbook';

interface HeroSectionProps {
  hero: HeroSettings;
  onUploadHeroPhoto: (file: File) => Promise<void>;
  onRemoveHeroPhoto: () => void;
  onUpdateHeroCaption: (caption: string) => void;
}

export function HeroSection({
  hero,
  onUploadHeroPhoto,
  onRemoveHeroPhoto,
  onUpdateHeroCaption,
}: HeroSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [editingCaption, setEditingCaption] = useState(false);
  const [captionDraft, setCaptionDraft] = useState(hero.heroPhotoCaption);

  const handleFile = async (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    setIsUploading(true);
    try {
      await onUploadHeroPhoto(file);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const saveCaption = () => {
    onUpdateHeroCaption(captionDraft.trim() || 'Benjamin & Princess Mae');
    setEditingCaption(false);
  };

  return (
    <section id="home" className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <div>
            <div className="hero-dedicated-pill">
              <Sparkles size={14} />
              <span>{hero.dedicatedTo}</span>
            </div>

            <div className="hero-cta-row">
              <a href="#counter" className="btn btn-primary">
                <span>Explore Our Love Story</span>
                <ArrowDown size={16} />
              </a>
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                <Camera size={16} />
                <span>
                  {isUploading
                    ? 'Saving Photo...'
                    : hero.heroPhotoUrl
                      ? 'Change Our Photo'
                      : 'Upload Photo of Us'}
                </span>
              </button>
            </div>
          </div>

          <div className="hero-photo-stage">
            <div className="hero-photo-halo" aria-hidden="true" />
            <div className="hero-polaroid">
              <div className="hero-polaroid-tape" aria-hidden="true" />
              <div
                className={`hero-photo-frame ${isDragging ? 'is-dragging' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void handleFile(file);
                    e.target.value = '';
                  }}
                />

                {hero.heroPhotoUrl ? (
                  <>
                    <img
                      src={hero.heroPhotoUrl}
                      alt="Benjamin and Princess Mae"
                      className="hero-photo-img"
                    />
                    <div className="hero-photo-overlay-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Replace our photo"
                        aria-label="Replace our photo"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        title="Remove photo"
                        aria-label="Remove photo"
                        onClick={onRemoveHeroPhoto}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="hero-photo-empty">
                    <div className="hero-photo-empty-icon">
                      <Heart size={28} fill="#f6d5dc" strokeWidth={1.6} />
                    </div>
                    <h2 className="hero-photo-empty-title">Our Keepsake Frame</h2>
                    <p className="hero-photo-empty-desc">
                      Upload a favorite picture of Benjamin &amp; Princess Mae, or drag and drop one right here.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                    >
                      <Upload size={14} />
                      <span>{isUploading ? 'Uploading...' : 'Choose Photo'}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="hero-polaroid-footer">
                {editingCaption ? (
                  <div style={{ display: 'flex', gap: '0.45rem', width: '100%' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={captionDraft}
                      onChange={(e) => setCaptionDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveCaption();
                        if (e.key === 'Escape') setEditingCaption(false);
                      }}
                      autoFocus
                      aria-label="Hero photo caption"
                    />
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Save caption"
                      onClick={saveCaption}
                    >
                      <Check size={15} />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="hero-polaroid-caption">{hero.heroPhotoCaption}</span>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Edit caption"
                      aria-label="Edit hero photo caption"
                      onClick={() => {
                        setCaptionDraft(hero.heroPhotoCaption);
                        setEditingCaption(true);
                      }}
                    >
                      <Pencil size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
