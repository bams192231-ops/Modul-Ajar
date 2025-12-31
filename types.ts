
export enum Fase {
  A = 'A',
  B = 'B',
  C = 'C'
}

export enum Semester {
  Ganjil = 'I (Ganjil)',
  Genap = 'II (Genap)'
}

export interface MasterTeacher {
  id: string;
  name: string;
  nip: string;
}

export interface MasterPrincipal {
  id: string;
  name: string;
  nip: string;
}

export interface ModulInput {
  schoolName: string;
  teacherId: string;
  principalId: string;
  position: string;
  level: string;
  class: string;
  fase: Fase;
  subject: string;
  material: string;
  semester: Semester;
  meetings: number;
  duration: string;
  dimensions: string[];
}

export interface ModulAjarData {
  identitas: {
    namaPenyusun: string;
    nip: string;
    satuanPendidikan: string;
    mataPelajaran: string;
    kelasFase: string;
    semester: string;
    tahunAjaran: string;
    jumlahPertemuan: string;
    durasiPertemuan: string;
  };
  identifikasi: {
    kesiapanSiswa: string;
    materiPelajaran: string;
    dimensiLulusan: string[];
  };
  desainPembelajaran: {
    analisisCP: string;
    lintasDisiplin: string;
    tujuanPembelajaran: string;
    topik: string;
    praktikPedagogis: string;
    lingkungan: string;
    digital: string;
    pertanyaanPemantik: string[];
  };
  pengalamanBelajar: Array<{
    pertemuan: number;
    tahapan: {
      awal: string;
      inti: {
        memahami: string;
        memahamiPrinsip: string[];
        mengaplikasi: string;
        mengaplikasiPrinsip: string[];
        merefleksi: string;
        merefleksiPrinsip: string[];
      };
      penutup: string;
    };
  }>;
  asesmen: {
    awal: string;
    proses: string;
    akhir: string;
  };
  lampiran: {
    lkpd: string;
    rubrikTable: Array<{
      aspek: string;
      kriteria: {
        perluBimbingan: string;
        cukup: string;
        baik: string;
        sangatBaik: string;
      }
    }>;
    remedialPengayaan: string;
    bahanBacaan: string;
    glosarium: string;
    daftarPustaka: string;
  };
}

export interface TestSession {
  sessionNumber: number;
  questions: string[];
  answers: string;
}

export interface TestContent {
  title: string;
  phase: Fase;
  sessions: TestSession[];
}
