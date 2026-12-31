import { useEffect, useState } from 'react';
import { Calendar, Check, Heart, Pencil, X } from 'lucide-react';
import {
  calculateRelationshipDuration,
  formatPhilippinesClock,
  formatReadableDate,
} from '../lib/dateCounter';
import { Reveal } from './Reveal';

interface CounterSectionProps {
  startDateIso: string;
  onUpdateStartDate: (newIso: string) => void;
}

export function CounterSection({ startDateIso, onUpdateStartDate }: CounterSectionProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [editingDate, setEditingDate] = useState(false);
  const [draftDate, setDraftDate] = useState(startDateIso);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const duration = calculateRelationshipDuration(startDateIso, now);

  const units = [
    { label: duration.months === 1 ? 'Month' : 'Months', value: duration.months },
    { label: duration.days === 1 ? 'Day' : 'Days', value: duration.days },
    { label: duration.hours === 1 ? 'Hour' : 'Hours', value: duration.hours },
    { label: duration.minutes === 1 ? 'Minute' : 'Minutes', value: duration.minutes },
    { label: duration.seconds === 1 ? 'Second' : 'Seconds', value: duration.seconds },
  ];

  const handleSaveDate = () => {
    if (draftDate) {
      onUpdateStartDate(draftDate);
    }
    setEditingDate(false);
  };

  return (
    <section id="counter" className="section section-cream">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">
              <Heart size={13} fill="currentColor" />
              <span>Every Second With You</span>
            </span>
            <h2 className="section-title">
              Counting Our <em>Time Together</em>
            </h2>
            <p className="section-subtitle">
              From November 21 onward — every passing second beside you is my favorite gift.
            </p>
          </div>

          <div className="counter-card">
            <div className="counter-date-row">
              {editingDate ? (
                <div
                  style={{
                    display: 'inline-flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <label htmlFor="relationship-start-input" className="form-label" style={{ margin: 0 }}>
                    Anniversary Date:
                  </label>
                  <input
                    id="relationship-start-input"
                    type="date"
                    className="form-input"
                    style={{ width: 'auto', padding: '0.4rem 0.7rem' }}
                    value={draftDate}
                    onChange={(e) => setDraftDate(e.target.value)}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    title="Save date"
                    aria-label="Save anniversary date"
                    onClick={handleSaveDate}
                  >
                    <Check size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    title="Cancel"
                    aria-label="Cancel date edit"
                    onClick={() => setEditingDate(false)}
                  >
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <>
                  <span className="counter-since-badge">
                    <Calendar size={15} color="#9c4356" />
                    <span>
                      Together since <strong>{formatReadableDate(startDateIso)}</strong> • PH Time{' '}
                      <strong>{formatPhilippinesClock(now)}</strong>
                    </span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setDraftDate(startDateIso);
                      setEditingDate(true);
                    }}
                  >
                    <Pencil size={13} />
                    <span>Adjust Year / Date</span>
                  </button>
                </>
              )}
            </div>

            {duration.isFuture ? (
              <p className="section-subtitle" style={{ textAlign: 'center' }}>
                Counting down with excitement to {formatReadableDate(startDateIso)}.
              </p>
            ) : (
              <div className="counter-grid" aria-live="off">
                {units.map((unit) => (
                  <div key={unit.label} className="counter-unit">
                    <span className="counter-value">
                      {String(unit.value).padStart(2, '0')}
                    </span>
                    <span className="counter-label">{unit.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
