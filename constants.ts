
import { MasterTeacher, MasterPrincipal, Fase } from './types';

export const INITIAL_TEACHERS: MasterTeacher[] = [
  { id: '1', name: 'Eva Dwi Wahyuni S.Pd', nip: '196511081994122001' },
  { id: '2', name: 'Susari, S.Pd', nip: '197505092021212001' },
  { id: '3', name: 'Sri Subektiningsih, S.Pd.SD', nip: '198811182022212011' },
  { id: '4', name: 'Lilis Maulidiyah, S.Pd', nip: '198910142014032001' },
  { id: '5', name: 'Nurul Indasah, S.Pd.I', nip: '198511102022211001' },
  { id: '6', name: 'Iis Nurul Hidayatul Amin, S.Pd.Gr', nip: '-' },
  { id: '7', name: 'Moh. Faris Rohman, S.Pd', nip: '-' },
  { id: '8', name: 'Ida Rizky Rohmah Fitrianti, S.Pd', nip: '-' },
  { id: '9', name: 'Dewi Hidayati', nip: '-' },
  { id: '10', name: 'Bambang Lukmanul Hakim', nip: '-' },
];

export const INITIAL_PRINCIPALS: MasterPrincipal[] = [
  { id: 'p1', name: 'Mahmudah, S.Pd.I', nip: '196601031987032005' },
  { id: 'p2', name: '-', nip: '-' },
];

export const JABATAN_OPTIONS = [
  'Guru Bahasa Inggris', 'Guru Bahasa Daerah', 'Guru PAI', 'Guru BTA', 'Guru PJOK',
  'Wali Kelas 1', 'Wali Kelas 2', 'Wali Kelas 3', 'Wali Kelas 4', 'Wali Kelas 5', 'Wali Kelas 6'
];

export const SUBJECT_OPTIONS = [
  'Pendidikan Agama Islam', 'Pendidikan Pancasila', 'Bahasa Indonesia', 'Matematika',
  'Ilmu Pengetahuan Alam dan Sosial', 'Bahasa Inggris', 'Seni Rupa',
  'Pendidikan Jasmani Olahraga dan Kesehatan', 'Bahasa Daerah (Jawa)', 'Baca Tulis Al-Qur\'an'
];

export const DIMENSI_OPTIONS = [
  'Keimanan & Ketakwaan', 'Kewargaan', 'Penalaran Kritis', 'Kreativitas',
  'Kolaborasi', 'Kemandirian', 'Kesehatan', 'Komunikasi'
];

export const PRINSIP_PEMBELAJARAN = [
  'Berkesadaran', 'Bermakna', 'Menggembirakan'
];

export const PEDAGOGY_STRATEGIES = [
  'Pembelajaran Berbasis Masalah (PBL)',
  'Pembelajaran Berbasis Proyek (PjBL)',
  'Pembelajaran Inkuiri',
  'Pembelajaran Kontekstual (CTL)',
  'Discovery Learning',
  'Cooperative Learning'
];

export const FASE_CLASSES: Record<Fase, string[]> = {
  [Fase.A]: ['Kelas 1', 'Kelas 2'],
  [Fase.B]: ['Kelas 3', 'Kelas 4'],
  [Fase.C]: ['Kelas 5', 'Kelas 6']
};
