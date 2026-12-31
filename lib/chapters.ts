export type ChapterId =
  | 'prologue'
  | 'morph'
  | 'constellation'
  | 'letter'
  | 'heartbeat'
  | 'playground'
  | 'starcatch'
  | 'bubbles'
  | 'memory'
  | 'gift'
  | 'portal'
  | 'wishes'
  | 'birthday'
  | 'note'
  | 'rifky'
  | 'kenangan'
  | 'melody'
  | 'susun'
  | 'coupon'
  | 'reasons'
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
  { id: 'starcatch', label: 'Bintang', nav: 'Bintang', three: true },
  { id: 'bubbles', label: 'Bubble', nav: 'Bubble', three: true },
  { id: 'memory', label: 'Memori', nav: 'Memori', three: true },
  { id: 'gift', label: 'Kado', nav: 'Kado', three: true },
  { id: 'portal', label: 'Portal', nav: 'Portal', three: true },
  { id: 'wishes', label: 'Harapan', nav: 'Harapan', three: false },
  { id: 'birthday', label: 'Twenty', nav: 'Ulang Tahun', three: true },
  { id: 'note', label: 'Untuk Sinta', nav: 'Untuk Sinta', three: true },
  { id: 'kenangan', label: 'Kenangan', nav: 'Kenangan', three: true },
  { id: 'rifky', label: 'Dari Rifky', nav: 'Rifky', three: true },
  { id: 'susun', label: 'Susun', nav: 'Susun', three: true },
  { id: 'coupon', label: 'Kupon', nav: 'Kupon', three: true },
  { id: 'melody', label: 'Ikuti Nadanya', nav: 'Nada', three: false },
  { id: 'reasons', label: 'Alasan', nav: 'Alasan', three: true },
  { id: 'finale', label: 'Selamanya', nav: 'Finale', three: true }
];

export const chapterIndex = (id: ChapterId) => CHAPTERS.findIndex((c) => c.id === id);
