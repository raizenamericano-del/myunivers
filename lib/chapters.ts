export type ChapterId =
  | 'prologue'
  | 'morph'
  | 'constellation'
  | 'letter'
  | 'heartbeat'
  | 'playground'
  | 'portal'
  | 'wishes'
  | 'birthday'
  | 'note'
  | 'finale';

export type Chapter = {
  id: ChapterId;
  label: string;
  nav: string;
  three: boolean;
};

/** Urutan chapter = urutan filmnya. */
export const CHAPTERS: Chapter[] = [
  { id: 'prologue', label: 'Prolog', nav: 'Prolog', three: true },
  { id: 'morph', label: 'Hati', nav: 'Hati', three: true },
  { id: 'constellation', label: 'Konstelasi', nav: 'Konstelasi', three: false },
  { id: 'letter', label: 'Surat', nav: 'Surat', three: true },
  { id: 'heartbeat', label: 'Galaksi', nav: 'Galaksi', three: true },
  { id: 'playground', label: 'Hati Sinta', nav: 'Hati Sinta', three: true },
  { id: 'portal', label: 'Portal', nav: 'Portal', three: true },
  { id: 'wishes', label: 'Harapan', nav: 'Harapan', three: false },
  { id: 'birthday', label: 'Twenty', nav: 'Ulang Tahun', three: true },
  { id: 'note', label: 'Untuk Sinta', nav: 'Untuk Sinta', three: true },
  { id: 'finale', label: 'Selamanya', nav: 'Finale', three: true }
];

export const chapterIndex = (id: ChapterId) => CHAPTERS.findIndex((c) => c.id === id);
