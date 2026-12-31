import { getPhilippinesDateParts } from '../lib/dateCounter';
import type { ScrapbookData } from '../types/scrapbook';

export function getDefaultNov21Iso(reference: Date = new Date()): string {
  const ph = getPhilippinesDateParts(reference);
  const onOrAfterNov21 =
    ph.monthIndex > 10 || (ph.monthIndex === 10 && ph.day >= 21);
  const year = onOrAfterNov21 ? ph.year : ph.year - 1;
  return `${year}-11-21`;
}

function makeEditorialKeepsakeArt(
  bgTop: string,
  bgBottom: string,
  accent: string,
  label: string,
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgTop}" />
        <stop offset="100%" stop-color="${bgBottom}" />
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="42%" r="45%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.72" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="600" height="720" fill="url(#g)" />
    <rect width="600" height="720" fill="url(#glow)" />
    <circle cx="300" cy="300" r="142" fill="none" stroke="${accent}" stroke-opacity="0.32" stroke-width="1.5" />
    <circle cx="300" cy="300" r="120" fill="none" stroke="${accent}" stroke-opacity="0.18" stroke-width="1" stroke-dasharray="4 6" />
    <path d="M300 356 C300 356 236 314 236 266 C236 241 255 224 277 224 C290 224 298 232 300 241 C302 232 310 224 323 224 C345 224 364 241 364 266 C364 314 300 356 300 356 Z" fill="${accent}" fill-opacity="0.24" stroke="${accent}" stroke-width="2" />
    <text x="300" y="510" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="24" fill="#6F5359">${label}</text>
    <text x="300" y="544" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="2.2" fill="#9A7E84">CLICK EDIT OR UPLOAD TO ADD YOUR PHOTO</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function createDefaultScrapbookData(): ScrapbookData {
  const nov21Iso = getDefaultNov21Iso();

  return {
    version: 1,
    startDateIso: nov21Iso,
    hero: {
      coupleNames: '',
      dedicatedTo: 'For Princess Mae Eden Marquez',
      mainTitle: '',
      subtitle: '',
      heroPhotoUrl: null,
      heroPhotoCaption: 'Benjamin & Princess Mae — Since November 21',
    },
    memories: [
      {
        id: 'mem-1',
        imageUrl: makeEditorialKeepsakeArt(
          '#FCECEF',
          '#F6E8DF',
          '#C86D80',
          'Our First Favorite Photo',
        ),
        caption: 'Where every little glance turned into my favorite memory.',
        date: nov21Iso,
        note: 'Upload one of your favorite pictures together here.',
        isPlaceholder: true,
        createdAt: 1,
      },
      {
        id: 'mem-2',
        imageUrl: makeEditorialKeepsakeArt(
          '#FAF1E8',
          '#F8E2E7',
          '#BA7A86',
          'Golden Hour Smiles',
        ),
        caption: 'Your smile still stops time every single day.',
        date: nov21Iso,
        note: 'Replace with a favorite date photo or candid snapshot.',
        isPlaceholder: true,
        createdAt: 2,
      },
      {
        id: 'mem-3',
        imageUrl: makeEditorialKeepsakeArt(
          '#F9E5EA',
          '#FDF6EE',
          '#C86D80',
          'Little Moments Together',
        ),
        caption: 'Ordinary afternoons become unforgettable beside you.',
        date: nov21Iso,
        note: 'Click the camera icon or + Add Memory to upload yours.',
        isPlaceholder: true,
        createdAt: 3,
      },
    ],
    timeline: [
      {
        id: 'tl-nov21',
        dateLabel: 'November 21',
        title: 'The Beginning of Us ❤️',
        description:
          'The day our paths officially intertwined as one story. From this moment on, every day carried a softer light and a deeper meaning.',
        isFoundational: true,
        sortOrder: 1,
      },
      {
        id: 'tl-2',
        dateLabel: 'Early Days',
        title: 'Endless Conversations & First Laughs',
        description:
          'The hours that felt like minutes, learning all the little things that make you Princess Mae — your warmth, your humor, and your gentle heart.',
        sortOrder: 2,
      },
      {
        id: 'tl-3',
        dateLabel: 'Every Day Since',
        title: 'Falling for You a Little More',
        description:
          'In quiet moments, spontaneous plans, and shared dreams, choosing you continues to be the easiest and happiest decision of my life.',
        sortOrder: 3,
      },
    ],
    letters: [
      {
        id: 'letter-1',
        title: 'From My Heart to Yours',
        greeting: 'My Dearest Princess Mae,',
        body: `If I could freeze time in one feeling, it would be the quiet peace I feel whenever I am with you.\n\nSince November 21, you have brought a warmth into my life that words barely do justice. Thank you for your patience, your laughter, your soft heart, and for letting me love you in both the big milestones and the smallest everyday moments.\n\nNo matter how busy or loud the world gets, you remain my favorite place to return to.`,
        closing: 'Always & completely yours,',
        signature: 'Benjamin ❤️',
        updatedAt: nov21Iso,
      },
    ],
    activeLetterId: 'letter-1',
    reasons: [
      {
        id: 'r-1',
        tag: 'Your Smile',
        text: 'The way your smile softens the hardest days and makes everything feel bright again.',
      },
      {
        id: 'r-2',
        tag: 'Your Heart',
        text: 'Your gentle, genuine kindness toward the people you care about — it makes me fall for you over and over.',
      },
      {
        id: 'r-3',
        tag: 'Your Laugh',
        text: 'Your laugh is still my absolute favorite sound in the entire world.',
      },
      {
        id: 'r-4',
        tag: 'Peace',
        text: 'How simply talking to you or holding your hand makes me feel completely at home.',
      },
      {
        id: 'r-5',
        tag: 'Little Details',
        text: 'The tiny expressions, little quirks, and thoughtful things you do without even realizing how adorable they are.',
      },
      {
        id: 'r-6',
        tag: 'Being You',
        text: 'Because you are uniquely Princess Mae Eden Marquez — and nobody else in this world could ever compare.',
      },
    ],
    surprises: [
      {
        id: 's-1',
        mood: 'Warm Hug',
        message:
          'Close your eyes for three seconds and imagine me wrapping my arms around you tightly. I am thinking of you right this moment, Princess Mae. ❤️',
      },
      {
        id: 's-2',
        mood: 'Reminder',
        message:
          'No matter how far apart we are right now, my favorite notification will always be your name, and my favorite place will always be right next to you.',
      },
      {
        id: 's-3',
        mood: 'Sweet Note',
        message:
          'Take a deep breath, drink some water, and smile for me — because you are deeply loved, cherished, and missed by Benjamin today.',
      },
      {
        id: 's-4',
        mood: 'Counting Down',
        message:
          'Every hour we spend apart just brings us closer to the next time I get to see your pretty face and hold your hand again.',
      },
      {
        id: 's-5',
        mood: 'Always',
        message:
          'Since November 21, my heart made its favorite choice and never looked back. You are my today and all of my tomorrows.',
      },
      {
        id: 's-6',
        mood: 'Little Secret',
        message:
          'Even on the quietest days, you cross my mind more times than I could ever count. I love you endlessly, Princess Mae.',
      },
    ],
    dreams: [
      {
        id: 'd-1',
        title: 'Cozy Café & Morning Dates',
        description: 'Slow mornings sipping warm drinks, sharing pastries, and talking about everything.',
        category: 'Dates',
        completed: false,
      },
      {
        id: 'd-2',
        title: 'A Sunset Trip Together',
        description: 'Watching the sky turn blush pink and gold while holding your hand somewhere new.',
        category: 'Travels',
        completed: false,
      },
      {
        id: 'd-3',
        title: 'Celebrating Every November 21',
        description: 'Marking our anniversaries year after year with handwritten letters and dinner dates.',
        category: 'Anniversaries',
        completed: false,
      },
      {
        id: 'd-4',
        title: 'A Full Album of Polaroids',
        description: 'Filling this gallery with hundreds of snapshots from spontaneous adventures and quiet nights.',
        category: 'Memories',
        completed: false,
      },
      {
        id: 'd-5',
        title: 'Late-Night Stargazing Drive',
        description: 'Playing our favorite songs with the windows down and wishing on stars together.',
        category: 'Dreams',
        completed: false,
      },
    ],
  };
}
