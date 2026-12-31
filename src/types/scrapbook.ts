export interface MemoryItem {
  id: string;
  imageUrl: string;
  caption: string;
  date: string; // YYYY-MM-DD or display string
  note?: string;
  isPlaceholder?: boolean;
  createdAt: number;
}

export interface TimelineMoment {
  id: string;
  dateLabel: string;
  title: string;
  description: string;
  isFoundational?: boolean;
  sortOrder?: number;
}

export interface LoveLetter {
  id: string;
  title: string;
  greeting: string;
  body: string;
  closing: string;
  signature: string;
  updatedAt: string;
}

export interface LoveReason {
  id: string;
  text: string;
  tag?: string;
}

export interface SurpriseNote {
  id: string;
  message: string;
  mood?: string;
}

export interface FutureDream {
  id: string;
  title: string;
  description: string;
  category: 'Dates' | 'Travels' | 'Anniversaries' | 'Memories' | 'Dreams';
  completed: boolean;
}

export interface HeroSettings {
  coupleNames: string;
  dedicatedTo: string;
  mainTitle: string;
  subtitle: string;
  heroPhotoUrl: string | null;
  heroPhotoCaption: string;
}

export interface ScrapbookData {
  version: number;
  startDateIso: string; // e.g. "2026-11-21"
  hero: HeroSettings;
  memories: MemoryItem[];
  timeline: TimelineMoment[];
  letters: LoveLetter[];
  activeLetterId: string;
  reasons: LoveReason[];
  surprises: SurpriseNote[];
  dreams: FutureDream[];
}
