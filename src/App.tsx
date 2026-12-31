import { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { getPhilippinesTodayIso } from './lib/dateCounter';
import { BackupModal } from './components/BackupModal';
import { CounterSection } from './components/CounterSection';
import { FinalSection } from './components/FinalSection';
import { FloatingHearts } from './components/FloatingHearts';
import { FutureSection } from './components/FutureSection';
import { HeroSection } from './components/HeroSection';
import { LoveLetterSection } from './components/LoveLetterSection';
import { MemoriesSection } from './components/MemoriesSection';
import { Navbar } from './components/Navbar';
import { ReasonsSection } from './components/ReasonsSection';
import { SurpriseSection } from './components/SurpriseSection';
import { TimelineSection } from './components/TimelineSection';
import { createDefaultScrapbookData } from './data/defaults';
import {
  deleteUploadedImageIfManaged,
  exportPortableBackup,
  importPortableBackup,
  loadScrapbookState,
  saveScrapbookState,
  uploadScrapbookImage,
  type StorageBackend,
} from './lib/storage';
import type {
  FutureDream,
  LoveLetter,
  LoveReason,
  MemoryItem,
  ScrapbookData,
  SurpriseNote,
  TimelineMoment,
} from './types/scrapbook';

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function App() {
  const [data, setData] = useState<ScrapbookData>(() => createDefaultScrapbookData());
  const [loaded, setLoaded] = useState(false);
  const [storageBackend, setStorageBackend] = useState<StorageBackend>('browser-idb');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [backupOpen, setBackupOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  useEffect(() => {
    let active = true;
    loadScrapbookState()
      .then(({ data: loadedData, backend }) => {
        if (!active) return;
        setData(loadedData);
        setStorageBackend(backend);
        setLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const persistUpdate = useCallback(
    (updater: (prev: ScrapbookData) => ScrapbookData, toast?: string) => {
      setData((prev) => {
        const next = updater(prev);
        setSaveStatus('saving');
        saveScrapbookState(next)
          .then(() => {
            setSaveStatus('saved');
          })
          .catch(() => {
            setSaveStatus('error');
          });
        return next;
      });
      if (toast) showToast(toast);
    },
    [showToast],
  );

  // Hero handlers
  const handleUploadHeroPhoto = async (file: File) => {
    const previousUrl = data.hero.heroPhotoUrl;
    const url = await uploadScrapbookImage(file);
    persistUpdate(
      (prev) => ({
        ...prev,
        hero: { ...prev.hero, heroPhotoUrl: url },
      }),
      'Couple photo saved!',
    );
    if (previousUrl && previousUrl !== url) {
      void deleteUploadedImageIfManaged(previousUrl);
    }
  };

  const handleRemoveHeroPhoto = () => {
    const previousUrl = data.hero.heroPhotoUrl;
    persistUpdate(
      (prev) => ({
        ...prev,
        hero: { ...prev.hero, heroPhotoUrl: null },
      }),
      'Photo removed',
    );
    void deleteUploadedImageIfManaged(previousUrl);
  };

  // Memory handlers
  const handleAddMemory = (item: Omit<MemoryItem, 'id' | 'createdAt'>) => {
    const newItem: MemoryItem = {
      ...item,
      id: makeId('mem'),
      createdAt: Date.now(),
    };
    persistUpdate(
      (prev) => ({
        ...prev,
        memories: [newItem, ...prev.memories],
      }),
      'Memory added to Polaroid wall!',
    );
  };

  const handleUpdateMemory = (id: string, updates: Partial<MemoryItem>) => {
    const existing = data.memories.find((m) => m.id === id);
    if (existing && updates.imageUrl && updates.imageUrl !== existing.imageUrl) {
      void deleteUploadedImageIfManaged(existing.imageUrl);
    }
    persistUpdate(
      (prev) => ({
        ...prev,
        memories: prev.memories.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      }),
      'Memory updated!',
    );
  };

  const handleDeleteMemory = (id: string) => {
    const existing = data.memories.find((m) => m.id === id);
    persistUpdate(
      (prev) => ({
        ...prev,
        memories: prev.memories.filter((m) => m.id !== id),
      }),
      'Memory removed',
    );
    void deleteUploadedImageIfManaged(existing?.imageUrl);
  };

  // Timeline handlers
  const handleAddMoment = (moment: Omit<TimelineMoment, 'id'>) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        timeline: [...prev.timeline, { ...moment, id: makeId('tl') }],
      }),
      'Timeline moment added!',
    );
  };

  const handleUpdateMoment = (id: string, updates: Partial<TimelineMoment>) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        timeline: prev.timeline.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      }),
      'Milestone updated!',
    );
  };

  const handleDeleteMoment = (id: string) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        timeline: prev.timeline.filter((m) => m.id !== id || m.isFoundational),
      }),
      'Milestone removed',
    );
  };

  // Letter handlers
  const handleUpdateLetter = (id: string, updates: Partial<LoveLetter>) => {
    const todayIso = getPhilippinesTodayIso();
    persistUpdate(
      (prev) => ({
        ...prev,
        letters: prev.letters.map((l) =>
          l.id === id ? { ...l, ...updates, updatedAt: todayIso } : l,
        ),
      }),
      'Love letter saved!',
    );
  };

  const handleAddLetter = (letter: Omit<LoveLetter, 'id' | 'updatedAt'>) => {
    const todayIso = getPhilippinesTodayIso();
    const created: LoveLetter = {
      ...letter,
      id: makeId('letter'),
      updatedAt: todayIso,
    };
    persistUpdate(
      (prev) => ({
        ...prev,
        letters: [...prev.letters, created],
        activeLetterId: created.id,
      }),
      'New letter created!',
    );
  };

  const handleDeleteLetter = (id: string) => {
    persistUpdate((prev) => {
      const remaining = prev.letters.filter((l) => l.id !== id);
      if (remaining.length === 0) return prev;
      return {
        ...prev,
        letters: remaining,
        activeLetterId:
          prev.activeLetterId === id ? remaining[0].id : prev.activeLetterId,
      };
    }, 'Letter deleted');
  };

  // Reasons handlers
  const handleAddReason = (reason: Omit<LoveReason, 'id'>) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        reasons: [...prev.reasons, { ...reason, id: makeId('reason') }],
      }),
      'Reason added!',
    );
  };

  const handleUpdateReason = (id: string, updates: Partial<LoveReason>) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        reasons: prev.reasons.map((r) => (r.id === id ? { ...r, ...updates } : r)),
      }),
      'Reason updated!',
    );
  };

  const handleDeleteReason = (id: string) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        reasons: prev.reasons.filter((r) => r.id !== id),
      }),
      'Reason removed',
    );
  };

  // Surprise notes handlers
  const handleAddSurprise = (note: Omit<SurpriseNote, 'id'>) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        surprises: [...prev.surprises, { ...note, id: makeId('surp') }],
      }),
      'Sweet message added!',
    );
  };

  const handleUpdateSurprise = (id: string, updates: Partial<SurpriseNote>) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        surprises: prev.surprises.map((s) => (s.id === id ? { ...s, ...updates } : s)),
      }),
      'Sweet message updated!',
    );
  };

  const handleDeleteSurprise = (id: string) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        surprises: prev.surprises.filter((s) => s.id !== id),
      }),
      'Sweet message removed',
    );
  };

  // Future dreams handlers
  const handleAddDream = (dream: Omit<FutureDream, 'id'>) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        dreams: [...prev.dreams, { ...dream, id: makeId('dream') }],
      }),
      'Dream added to Our Future!',
    );
  };

  const handleUpdateDream = (id: string, updates: Partial<FutureDream>) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        dreams: prev.dreams.map((d) => (d.id === id ? { ...d, ...updates } : d)),
      }),
      updates.completed === true
        ? 'Memory unlocked together!'
        : updates.completed === false
          ? 'Updated dream status'
          : 'Dream updated!',
    );
  };

  const handleDeleteDream = (id: string) => {
    persistUpdate(
      (prev) => ({
        ...prev,
        dreams: prev.dreams.filter((d) => d.id !== id),
      }),
      'Dream removed',
    );
  };

  // Backup handlers
  const handleExportBackup = async () => {
    const json = await exportPortableBackup(data);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `benjamin-princess-mae-keepsake-${getPhilippinesTodayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Keepsake backup downloaded!');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const restored = await importPortableBackup(text);
      setData(restored);
      showToast('Keepsake restored successfully!');
    } catch {
      showToast('Invalid backup file — could not restore.');
    }
  };

  const handleResetDefaults = () => {
    const fresh = createDefaultScrapbookData();
    persistUpdate(() => fresh, 'Restored starter template');
  };

  return (
    <div className="app-shell" data-loaded={loaded ? 'true' : 'false'}>
      <FloatingHearts />
      <Navbar saveStatus={saveStatus} onOpenBackup={() => setBackupOpen(true)} />

      <main>
        <HeroSection
          hero={data.hero}
          onUploadHeroPhoto={handleUploadHeroPhoto}
          onRemoveHeroPhoto={handleRemoveHeroPhoto}
          onUpdateHeroCaption={(caption) =>
            persistUpdate(
              (prev) => ({ ...prev, hero: { ...prev.hero, heroPhotoCaption: caption } }),
              'Caption updated!',
            )
          }
        />

        <CounterSection
          startDateIso={data.startDateIso}
          onUpdateStartDate={(newIso) =>
            persistUpdate((prev) => ({ ...prev, startDateIso: newIso }), 'Anniversary date updated!')
          }
        />

        <MemoriesSection
          memories={data.memories}
          onUploadImage={uploadScrapbookImage}
          onAddMemory={handleAddMemory}
          onUpdateMemory={handleUpdateMemory}
          onDeleteMemory={handleDeleteMemory}
        />

        <TimelineSection
          timeline={data.timeline}
          onAddMoment={handleAddMoment}
          onUpdateMoment={handleUpdateMoment}
          onDeleteMoment={handleDeleteMoment}
        />

        <LoveLetterSection
          letters={data.letters}
          activeLetterId={data.activeLetterId}
          onSelectLetter={(id) =>
            persistUpdate((prev) => ({ ...prev, activeLetterId: id }))
          }
          onUpdateLetter={handleUpdateLetter}
          onAddLetter={handleAddLetter}
          onDeleteLetter={handleDeleteLetter}
        />

        <ReasonsSection
          reasons={data.reasons}
          onAddReason={handleAddReason}
          onUpdateReason={handleUpdateReason}
          onDeleteReason={handleDeleteReason}
        />

        <SurpriseSection
          surprises={data.surprises}
          onAddSurprise={handleAddSurprise}
          onUpdateSurprise={handleUpdateSurprise}
          onDeleteSurprise={handleDeleteSurprise}
        />

        <FutureSection
          dreams={data.dreams}
          onAddDream={handleAddDream}
          onUpdateDream={handleUpdateDream}
          onDeleteDream={handleDeleteDream}
        />
      </main>

      <FinalSection
        storageBackend={storageBackend}
        onOpenBackup={() => setBackupOpen(true)}
      />

      <BackupModal
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetDefaults={handleResetDefaults}
      />

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <Check size={15} color="#f5d3dc" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
