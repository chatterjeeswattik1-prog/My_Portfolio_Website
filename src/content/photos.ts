// ---------------------------------------------------------------
// PHOTOS, in English and German. Files live in public/assets/photos/
// (resized to ≤1400 px). `tag` is the small camera-style label.
// ---------------------------------------------------------------
import { L } from '../i18n';

export interface Photo {
  id: string;
  src: string;
  title: string;
  caption: string;
  tag: string;
  /** CSS object-position, to keep the important part in frame when cropped. */
  focus?: string;
}

export const portrait = {
  src: '/assets/photos/swattik-profile.jpg',
  alt: L('Swattik Chatterjee', 'Swattik Chatterjee'),
};

const en: Photo[] = [
  {
    id: 'ai-award', src: '/assets/photos/ai-award.jpg', tag: 'ALCOVE REALTY · 2026', focus: '72% 40%',
    title: 'Core Team AI Award',
    caption: 'Receiving the Core Team AI Award at Alcove Realty, for driving AI adoption across the organisation.',
  },
  {
    id: 'sih-prototype', src: '/assets/photos/sih-prototype.jpg', tag: 'SIH 2025 · GRAND FINALE', focus: '50% 45%',
    title: 'Smart India Hackathon 2025 · Grand Finalist',
    caption: 'Team Suryadut with the working prototype at the Grand Finale, GIET University, Gunupur (November 2025).',
  },
  {
    id: 'sih-finale', src: '/assets/photos/sih-finale.jpg', tag: 'SIH 2025 · GUNUPUR', focus: '50% 40%',
    title: 'With the evaluators',
    caption: 'Team Suryadut with the evaluators and our mentor at the Smart India Hackathon 2025 Grand Finale (AICTE, Ministry of Education).',
  },
  {
    id: 'incubes-team', src: '/assets/photos/incubes-team.jpg', tag: 'INCUBES 2025', focus: '50% 35%',
    title: 'InCubES 2025 Investor Summit',
    caption: 'At the InCubES 2025 National Investor Startup Summit, where our startup was incubated at an INR 40 lakh valuation.',
  },
  {
    id: 'incubes-summit', src: '/assets/photos/incubes-summit.jpg', tag: 'INCUBES 2025 · PITCH', focus: '40% 40%',
    title: 'Pitch day',
    caption: 'Getting ready to pitch at the InCubES 2025 summit.',
  },
];

const de: Photo[] = [
  { ...en[0], title: 'Core Team AI Award', caption: 'Verleihung des Core Team AI Award bei Alcove Realty, für die Einführung von KI im gesamten Unternehmen.' },
  { ...en[1], title: 'Smart India Hackathon 2025 · Grand Finalist', caption: 'Team Suryadut mit dem funktionierenden Prototyp im Grand Finale, GIET University, Gunupur (November 2025).' },
  { ...en[2], title: 'Mit der Jury', caption: 'Team Suryadut mit der Jury und unserem Mentor im Grand Finale des Smart India Hackathon 2025 (AICTE, Bildungsministerium).' },
  { ...en[3], title: 'InCubES 2025 Investor Summit', caption: 'Beim InCubES 2025 National Investor Startup Summit, bei dem unser Startup mit einer Bewertung von 40 Lakh INR inkubiert wurde.' },
  { ...en[4], title: 'Pitch-Tag', caption: 'Vorbereitung auf den Pitch beim InCubES 2025 Summit.' },
];

export const photos = L(en, de);
export const photoById = (id: string) => photos.find(p => p.id === id);
/** Which photos belong to an achievement line (matched on its text). */
export function photosForAchievement(text: string): Photo[] {
  const ids = /AI Award/i.test(text) ? ['ai-award'] : /Hackathon/i.test(text) ? ['sih-prototype', 'sih-finale'] : /InCubES/i.test(text) ? ['incubes-team', 'incubes-summit'] : [];
  return ids.map(photoById).filter((p): p is Photo => !!p);
}
