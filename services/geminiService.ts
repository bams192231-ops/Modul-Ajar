
import { GoogleGenAI, Type } from "@google/genai";
import { ModulInput, ModulAjarData, TestContent, Fase } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateModulAjar = async (input: ModulInput, teacherName: string, teacherNip: string): Promise<ModulAjarData> => {
  const currentYear = new Date().getFullYear();
  const nextYear = currentYear + 1;
  const tahunAjaran = `${currentYear}/${nextYear}`;

  const prompt = `
    Anda adalah "Expert Instructional Designer & Curriculum Architect" Kurikulum Merdeka Indonesia dan Framework Pembelajaran Mendalam (Deep Learning).
    Buatkan Modul Ajar (RPM) yang sangat mendalam dan TRANSFORMASI untuk:
    Mata Pelajaran: ${input.subject}, Materi: ${input.material}, Fase: ${input.fase}, Kelas: ${input.class}.
    Jumlah Pertemuan: ${input.meetings}.

    ATURAN KETAT ISI & FORMATTING (WAJIB):
    
    1. IDENTITAS & DESAIN (III):
       - Pilih SATU Model Pembelajaran spesifik untuk SETIAP pertemuan (Contoh: Pertemuan 1: PBL, Pertemuan 2: Discovery Learning).
       - Tujuan Pembelajaran (TP) harus menggunakan rumus ABCD dengan KKO tingkat tinggi (C4-C6).

    2. PENGALAMAN BELAJAR (IV) - WAJIB SANGAT DETAIL:
       - TAHAP AWAL: Harus mengandung aktivitas "Salam, Berdoa, dan Presensi" di setiap pertemuan.
       - TAHAP INTI (FRAMEWORK DPL): Harus dibagi menjadi Memahami, Mengaplikasi, dan Merefleksi.
       - SETIAP BARIS aktivitas dalam Awal, Inti, dan Penutup HARUS diawali dengan simbol bullet "•".
       - Gunakan bullet "•" untuk memisahkan aktivitas Guru dan Murid secara spesifik dan runtut.
       - JANGAN gunakan angka (1, 2, 3) atau strip (-). HANYA bullet "•".
       - Contoh Format:
         • Guru memberikan pertanyaan pemantik tentang...
         • Murid berdiskusi dalam kelompok untuk mencari...
         • Guru mengamati dan memberikan bimbingan pada...

    3. PRINSIP PEMBELAJARAN:
       - Di setiap sub-tahap inti (Memahami/Mengaplikasi/Merefleksi), pilih minimal 2 prinsip dari: Berkesadaran, Bermakna, Menggembirakan.

    4. ASESMEN & LAMPIRAN:
       - Sertakan teknik asesmen awal, proses, dan akhir.
       - Buat rubrik penilaian dalam bentuk tabel kriteria yang jelas.

    Hasilkan output dalam format JSON sesuai schema yang diberikan.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          identitas: {
            type: Type.OBJECT,
            properties: {
              namaPenyusun: { type: Type.STRING },
              nip: { type: Type.STRING },
              satuanPendidikan: { type: Type.STRING },
              mataPelajaran: { type: Type.STRING },
              kelasFase: { type: Type.STRING },
              semester: { type: Type.STRING },
              tahunAjaran: { type: Type.STRING },
              jumlahPertemuan: { type: Type.STRING },
              durasiPertemuan: { type: Type.STRING },
            },
            required: ["namaPenyusun", "nip", "satuanPendidikan", "mataPelajaran", "kelasFase", "semester", "tahunAjaran", "jumlahPertemuan", "durasiPertemuan"]
          },
          identifikasi: {
            type: Type.OBJECT,
            properties: {
              kesiapanSiswa: { type: Type.STRING },
              materiPelajaran: { type: Type.STRING },
              dimensiLulusan: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["kesiapanSiswa", "materiPelajaran", "dimensiLulusan"]
          },
          desainPembelajaran: {
            type: Type.OBJECT,
            properties: {
              analisisCP: { type: Type.STRING },
              lintasDisiplin: { type: Type.STRING },
              tujuanPembelajaran: { type: Type.STRING },
              topik: { type: Type.STRING },
              praktikPedagogis: { type: Type.STRING, description: "Sebutkan model pembelajaran spesifik untuk tiap pertemuan, misal: Pertemuan 1: PBL, Pertemuan 2: PjBL" },
              lingkungan: { type: Type.STRING },
              digital: { type: Type.STRING },
              pertanyaanPemantik: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["analisisCP", "lintasDisiplin", "tujuanPembelajaran", "topik", "praktikPedagogis", "lingkungan", "digital", "pertanyaanPemantik"]
          },
          pengalamanBelajar: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pertemuan: { type: Type.NUMBER },
                tahapan: {
                  type: Type.OBJECT,
                  properties: {
                    awal: { type: Type.STRING, description: "Setiap baris aktivitas WAJIB diawali dengan '• '. Harus ada Salam, Doa, Presensi." },
                    inti: {
                      type: Type.OBJECT,
                      properties: {
                        memahami: { type: Type.STRING, description: "Setiap baris aktivitas WAJIB diawali dengan '• '." },
                        memahamiPrinsip: { type: Type.ARRAY, items: { type: Type.STRING } },
                        mengaplikasi: { type: Type.STRING, description: "Setiap baris aktivitas WAJIB diawali dengan '• '." },
                        mengaplikasiPrinsip: { type: Type.ARRAY, items: { type: Type.STRING } },
                        merefleksi: { type: Type.STRING, description: "Setiap baris aktivitas WAJIB diawali dengan '• '." },
                        merefleksiPrinsip: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                      required: ["memahami", "memahamiPrinsip", "mengaplikasi", "mengaplikasiPrinsip", "merefleksi", "merefleksiPrinsip"]
                    },
                    penutup: { type: Type.STRING, description: "Setiap baris aktivitas WAJIB diawali dengan '• '." },
                  },
                  required: ["awal", "inti", "penutup"]
                }
              },
              required: ["pertemuan", "tahapan"]
            }
          },
          asesmen: {
            type: Type.OBJECT,
            properties: {
              awal: { type: Type.STRING },
              proses: { type: Type.STRING },
              akhir: { type: Type.STRING },
            },
            required: ["awal", "proses", "akhir"]
          },
          lampiran: {
            type: Type.OBJECT,
            properties: {
              lkpd: { type: Type.STRING },
              rubrikTable: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    aspek: { type: Type.STRING },
                    kriteria: {
                      type: Type.OBJECT,
                      properties: {
                        perluBimbingan: { type: Type.STRING },
                        cukup: { type: Type.STRING },
                        baik: { type: Type.STRING },
                        sangatBaik: { type: Type.STRING },
                      },
                      required: ["perluBimbingan", "cukup", "baik", "sangatBaik"]
                    }
                  },
                  required: ["aspek", "kriteria"]
                }
              },
              remedialPengayaan: { type: Type.STRING },
              bahanBacaan: { type: Type.STRING },
              glosarium: { type: Type.STRING },
              daftarPustaka: { type: Type.STRING },
            },
            required: ["lkpd", "rubrikTable", "remedialPengayaan", "bahanBacaan", "glosarium", "daftarPustaka"]
          }
        },
        required: ["identitas", "identifikasi", "desainPembelajaran", "pengalamanBelajar", "asesmen", "lampiran"]
      }
    }
  });

  const rawData = JSON.parse(response.text);
  
  return {
    ...rawData,
    identitas: {
      ...rawData.identitas,
      namaPenyusun: teacherName,
      nip: teacherNip,
      satuanPendidikan: input.schoolName,
      mataPelajaran: input.subject,
      kelasFase: `${input.class} / Fase ${input.fase}`,
      semester: input.semester,
      tahunAjaran,
      jumlahPertemuan: String(input.meetings),
      durasiPertemuan: input.duration
    },
    identifikasi: {
      ...rawData.identifikasi,
      dimensiLulusan: input.dimensions
    }
  };
};

export const generateTest = async (type: 'formatif' | 'sumatif', fase: Fase, subject: string, material: string, totalMeetings: number): Promise<TestContent> => {
  let requirements = "";
  if (type === 'formatif') {
    requirements = `Buatkan PAKET SOAL TERPISAH UNTUK SETIAP PERTEMUAN (Total ${totalMeetings} Pertemuan). 
    SETIAP SESI/PERTEMUAN MEMILIKI EVALUASINYA SENDIRI.
    Fase ${fase}: ${fase === Fase.A ? '10 PG, 10 Rumpang' : fase === Fase.B ? '15 PG, 10 Rumpang' : '20 PG, 10 Rumpang'} PER PERTEMUAN.`;
  } else {
    requirements = `Buatkan 1 Paket Soal Sumatif Akhir BAB sesuai input Fase ${fase}. 
    Fase ${fase}: ${fase === Fase.A ? '15 PG, 10 Jawaban Pendek, 5 Uraian' : fase === Fase.B ? '20 PG, 10 Jawaban Pendek, 5 Uraian' : '25 PG, 10 Jawaban Pendek, 5 Uraian'}.`;
  }

  const prompt = `
    Buatlah soal ${type.toUpperCase()} Kurikulum Merdeka yang rapi dan profesional.
    Mata Pelajaran: ${subject}, Materi: ${material}, Fase: ${fase}.
    ${requirements}
    
    Ketentuan:
    - Masukkan dalam struktur JSON dengan array "sessions".
    - Jika SUMATIF, array sessions hanya berisi 1 objek (BAB AKHIR).
    - Jika FORMATIF, array sessions berisi ${totalMeetings} objek (Satu objek per pertemuan).
    - Sertakan Kunci Jawaban yang Lengkap di akhir setiap sesi.
    - Soal harus menantang dan sesuai tingkat kognitif Fase ${fase}.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          phase: { type: Type.STRING },
          sessions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sessionNumber: { type: Type.NUMBER },
                questions: { type: Type.ARRAY, items: { type: Type.STRING } },
                answers: { type: Type.STRING }
              },
              required: ["sessionNumber", "questions", "answers"]
            }
          }
        },
        required: ["title", "phase", "sessions"]
      }
    }
  });

  return JSON.parse(response.text);
};
