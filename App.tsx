
import React, { useState } from 'react';
import { 
  Fase, 
  Semester, 
  MasterTeacher, 
  MasterPrincipal, 
  ModulInput, 
  ModulAjarData,
  TestContent
} from './types';
import { 
  INITIAL_TEACHERS, 
  INITIAL_PRINCIPALS, 
  JABATAN_OPTIONS, 
  SUBJECT_OPTIONS, 
  DIMENSI_OPTIONS,
  FASE_CLASSES 
} from './constants';
import { generateModulAjar, generateTest } from './services/geminiService';

// Declare html2pdf for TypeScript
declare var html2pdf: any;

// --- Helper Functions ---
const formatWithBullets = (text: string) => {
  if (!text) return "";
  // Ensure every line starts with a bullet. 
  // If the line already has one, don't double it.
  return text.split('\n')
    .filter(line => line.trim().length > 0)
    .map(line => line.trim().startsWith('•') ? line.trim() : `• ${line.trim()}`)
    .join('\n');
};

// --- Sub-components ---

const MasterDataEditor: React.FC<{
  teachers: MasterTeacher[];
  principals: MasterPrincipal[];
  onUpdateTeachers: (t: MasterTeacher[]) => void;
  onUpdatePrincipals: (p: MasterPrincipal[]) => void;
}> = ({ teachers, principals, onUpdateTeachers, onUpdatePrincipals }) => {
  const [newTName, setNewTName] = useState('');
  const [newTNip, setNewTNip] = useState('');
  const [newPName, setNewPName] = useState('');
  const [newPNip, setNewPNip] = useState('');

  const addTeacher = () => {
    if (!newTName) return;
    onUpdateTeachers([...teachers, { id: Date.now().toString(), name: newTName, nip: newTNip }]);
    setNewTName(''); setNewTNip('');
  };

  const removeTeacher = (id: string) => {
    onUpdateTeachers(teachers.filter(t => t.id !== id));
  };

  const addPrincipal = () => {
    if (!newPName) return;
    onUpdatePrincipals([...principals, { id: Date.now().toString(), name: newPName, nip: newPNip }]);
    setNewPName(''); setNewPNip('');
  };

  const removePrincipal = (id: string) => {
    onUpdatePrincipals(principals.filter(p => p.id !== id));
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-xl space-y-8 border border-slate-100">
      <section>
        <h3 className="text-xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
          <i className="fas fa-chalkboard-teacher"></i> Master Data Guru
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-4">
          <input className="border-2 border-slate-200 rounded-lg p-2 text-sm focus:border-indigo-500 outline-none transition-colors" placeholder="Nama Guru" value={newTName} onChange={e => setNewTName(e.target.value)} />
          <input className="border-2 border-slate-200 rounded-lg p-2 text-sm focus:border-indigo-500 outline-none transition-colors" placeholder="NIP Guru" value={newTNip} onChange={e => setNewTNip(e.target.value)} />
          <button onClick={addTeacher} className="bg-indigo-600 text-white rounded-lg px-4 py-2 hover:bg-indigo-700 transition font-bold shadow-md">Tambah Guru</button>
        </div>
        <div className="max-h-48 overflow-y-auto space-y-1 pr-2">
          {teachers.map(t => (
            <div key={t.id} className="flex justify-between items-center p-2 bg-indigo-50/50 rounded text-sm border border-indigo-100">
              <span className="font-medium">{t.name} <span className="text-slate-500 font-normal">({t.nip})</span></span>
              <button onClick={() => removeTeacher(t.id)} className="text-red-500 hover:text-red-700 p-1 transition-colors"><i className="fas fa-trash"></i></button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-xl font-bold text-teal-700 mb-4 flex items-center gap-2">
          <i className="fas fa-user-tie"></i> Master Data Kepala Sekolah
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-4">
          <input className="border-2 border-slate-200 rounded-lg p-2 text-sm focus:border-teal-500 outline-none transition-colors" placeholder="Nama Kepala Sekolah" value={newPName} onChange={e => setNewPName(e.target.value)} />
          <input className="border-2 border-slate-200 rounded-lg p-2 text-sm focus:border-teal-500 outline-none transition-colors" placeholder="NIP" value={newPNip} onChange={e => setNewPNip(e.target.value)} />
          <button onClick={addPrincipal} className="bg-teal-600 text-white rounded-lg px-4 py-2 hover:bg-teal-700 transition font-bold shadow-md">Tambah Kepsek</button>
        </div>
        <div className="max-h-40 overflow-y-auto space-y-1 pr-2">
          {principals.map(p => (
            <div key={p.id} className="flex justify-between items-center p-2 bg-teal-50/50 rounded text-sm border border-teal-100">
              <span className="font-medium">{p.name} <span className="text-slate-500 font-normal">({p.nip})</span></span>
              <button onClick={() => removePrincipal(p.id)} className="text-red-500 hover:text-red-700 p-1 transition-colors"><i className="fas fa-trash"></i></button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const ResultView: React.FC<{ data: ModulAjarData; principal: MasterPrincipal; teacher: MasterTeacher }> = ({ data, principal, teacher }) => {
  const downloadDoc = () => {
    const header = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <style>
          @page { size: A4; margin: 2cm; }
          body { font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.5; color: black; }
          table { width: 100%; border-collapse: collapse; border: 1.5pt solid black; margin-bottom: 12pt; table-layout: fixed; }
          th, td { border: 1pt solid black; padding: 6pt; vertical-align: top; word-wrap: break-word; }
          .section-header { background-color: #f0f0f0; font-weight: bold; text-align: left; text-transform: uppercase; }
          .signature-table { border: none; margin-top: 40pt; }
          .signature-table td { border: none; text-align: center; width: 50%; }
          .dpl-box { margin-bottom: 8pt; border-left: 3pt solid #4f46e5; padding-left: 8pt; }
        </style>
      </head>
      <body>
    `;
    const footer = "</body></html>";
    const sourceHTML = header + document.getElementById("document-content")?.innerHTML + footer;
    
    const blob = new Blob(['\ufeff', sourceHTML], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Modul_Ajar_${data.identitas.mataPelajaran}_${data.identitas.namaPenyusun}.doc`;
    link.click();
  };

  const downloadPdf = () => {
    const element = document.getElementById('document-content');
    if (!element) return;

    const opt = {
      margin:       [10, 10, 10, 10],
      filename:     `Modul_Ajar_${data.identitas.mataPelajaran}_${data.identitas.namaPenyusun}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
  };

  return (
    <div className="mt-12 bg-white p-4 md:p-10 shadow-2xl rounded-3xl border border-slate-200">
      <div className="flex flex-wrap justify-end mb-6 gap-3 no-print">
        <button onClick={downloadDoc} className="bg-emerald-600 text-white px-6 py-2.5 rounded-full hover:bg-emerald-700 transition flex items-center gap-2 font-bold shadow-lg text-sm">
          <i className="fas fa-file-word"></i> Download Word
        </button>
        <button onClick={downloadPdf} className="bg-indigo-600 text-white px-6 py-2.5 rounded-full hover:bg-indigo-700 transition flex items-center gap-2 font-bold shadow-lg text-sm">
          <i className="fas fa-file-pdf"></i> Download PDF
        </button>
      </div>

      <div id="document-content" className="prose prose-slate max-w-none text-slate-900 bg-white p-1">
        <h1 className="text-center text-2xl font-black underline uppercase mb-8">MODUL AJAR KURIKULUM MERDEKA / Deep Learning</h1>
        
        <div className="overflow-x-auto">
          {/* I. IDENTITAS */}
          <table className="w-full border-collapse border-2 border-slate-800 mb-6">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th colSpan={2} className="p-3 text-left uppercase font-black tracking-wider">I. IDENTITAS</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="border border-slate-800 p-2 font-bold bg-slate-100 w-1/3">Nama Penyusun</td><td className="border border-slate-800 p-2">{data.identitas.namaPenyusun}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-slate-100">NIP</td><td className="border border-slate-800 p-2">{data.identitas.nip}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-slate-100">Satuan Pendidikan</td><td className="border border-slate-800 p-2">{data.identitas.satuanPendidikan}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-slate-100">Mata Pelajaran</td><td className="border border-slate-800 p-2">{data.identitas.mataPelajaran}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-slate-100">Kelas / Fase</td><td className="border border-slate-800 p-2">{data.identitas.kelasFase}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-slate-100">Semester</td><td className="border border-slate-800 p-2">{data.identitas.semester}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-slate-100">Tahun Ajaran</td><td className="border border-slate-800 p-2">{data.identitas.tahunAjaran}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-slate-100">Jumlah Pertemuan</td><td className="border border-slate-800 p-2">{data.identitas.jumlahPertemuan}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-slate-100">Durasi Pertemuan</td><td className="border border-slate-800 p-2">{data.identitas.durasiPertemuan}</td></tr>
            </tbody>
          </table>

          {/* II. IDENTIFIKASI */}
          <table className="w-full border-collapse border-2 border-slate-800 mb-6">
            <thead>
              <tr className="bg-teal-700 text-white">
                <th colSpan={2} className="p-3 text-left uppercase font-black tracking-wider">II. IDENTIFIKASI</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="border border-slate-800 p-2 font-bold bg-teal-50 w-1/3">Kesiapan Murid</td><td className="border border-slate-800 p-2">{data.identifikasi.kesiapanSiswa}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-teal-50">Materi Pelajaran</td><td className="border border-slate-800 p-2">{data.identifikasi.materiPelajaran}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-teal-50">Dimensi Lulusan</td><td className="border border-slate-800 p-2">{data.identifikasi.dimensiLulusan.join(', ')}</td></tr>
            </tbody>
          </table>

          {/* III. DESAIN PEMBELAJARAN */}
          <table className="w-full border-collapse border-2 border-slate-800 mb-6">
            <thead>
              <tr className="bg-amber-700 text-white">
                <th colSpan={2} className="p-3 text-left uppercase font-black tracking-wider">III. DESAIN PEMBELAJARAN (FRAMEWORK Deep Learning)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="border border-slate-800 p-2 font-bold bg-amber-50 w-1/3">Analisis CP</td><td className="border border-slate-800 p-2 font-medium">{data.desainPembelajaran.analisisCP}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-amber-50">Lintas Disiplin Ilmu</td><td className="border border-slate-800 p-2">{data.desainPembelajaran.lintasDisiplin}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-amber-50">Tujuan Pembelajaran (ABCD)</td><td className="border border-slate-800 p-2 font-bold text-indigo-800">{data.desainPembelajaran.tujuanPembelajaran}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-amber-50">Topik Utama</td><td className="border border-slate-800 p-2">{data.desainPembelajaran.topik}</td></tr>
              <tr>
                <td className="border border-slate-800 p-2 font-bold bg-amber-200">Praktik Pedagogis (Model)</td>
                <td className="border border-slate-800 p-2 font-black text-rose-700 uppercase">{data.desainPembelajaran.praktikPedagogis}</td>
              </tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-amber-50">Lingkungan Belajar</td><td className="border border-slate-800 p-2">{data.desainPembelajaran.lingkungan}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-amber-50">Pemanfaatan Digital</td><td className="border border-slate-800 p-2">{data.desainPembelajaran.digital}</td></tr>
              <tr>
                <td className="border border-slate-800 p-2 font-bold bg-amber-50">Pertanyaan Pemantik</td>
                <td className="border border-slate-800 p-2">
                  <ul className="list-disc ml-5 font-medium">{data.desainPembelajaran.pertanyaanPemantik.map((q, i) => <li key={i}>{q}</li>)}</ul>
                </td>
              </tr>
            </tbody>
          </table>

          {/* IV. PENGALAMAN BELAJAR */}
          <table className="w-full border-collapse border-2 border-slate-800 mb-6">
            <thead>
              <tr className="bg-blue-800 text-white">
                <th className="p-3 text-left uppercase font-black tracking-wider w-32">IV. PENGALAMAN BELAJAR</th>
                <th className="p-3 text-left uppercase font-black tracking-wider">AKTIVITAS TRANSFORMASI</th>
              </tr>
            </thead>
            <tbody>
              {data.pengalamanBelajar.map((pertemuan, idx) => (
                <React.Fragment key={idx}>
                  <tr className="bg-blue-100 font-bold"><td colSpan={2} className="border border-slate-800 p-2 text-center uppercase tracking-widest">Pertemuan Ke-{pertemuan.pertemuan}</td></tr>
                  <tr>
                    <td className="border border-slate-800 p-2 font-bold bg-slate-50">TAHAP AWAL (10')</td>
                    <td className="border border-slate-800 p-2 whitespace-pre-line leading-relaxed italic text-slate-700">
                      {formatWithBullets(pertemuan.tahapan.awal)}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 p-2 font-bold bg-slate-50">TAHAP INTI (50')</td>
                    <td className="border border-slate-800 p-2 space-y-6">
                      <div className="border-l-4 border-indigo-600 pl-4 py-2 bg-indigo-50/20 rounded-r-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-black underline text-indigo-900 text-lg">MEMAHAMI</span>
                          <span className="text-[10px] bg-indigo-600 text-white px-3 py-1 rounded-full font-bold uppercase tracking-widest">Prinsip: {pertemuan.tahapan.inti.memahamiPrinsip.join(', ')}</span>
                        </div>
                        <div className="whitespace-pre-line text-sm leading-loose font-medium text-slate-800">
                          {formatWithBullets(pertemuan.tahapan.inti.memahami)}
                        </div>
                      </div>

                      <div className="border-l-4 border-emerald-600 pl-4 py-2 bg-emerald-50/20 rounded-r-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-black underline text-emerald-900 text-lg">MENGAPLIKASI</span>
                          <span className="text-[10px] bg-emerald-600 text-white px-3 py-1 rounded-full font-bold uppercase tracking-widest">Prinsip: {pertemuan.tahapan.inti.mengaplikasiPrinsip.join(', ')}</span>
                        </div>
                        <div className="whitespace-pre-line text-sm leading-loose font-medium text-slate-800">
                          {formatWithBullets(pertemuan.tahapan.inti.mengaplikasi)}
                        </div>
                      </div>

                      <div className="border-l-4 border-amber-600 pl-4 py-2 bg-amber-50/20 rounded-r-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-black underline text-amber-900 text-lg">MEREFLEKSI</span>
                          <span className="text-[10px] bg-amber-600 text-white px-3 py-1 rounded-full font-bold uppercase tracking-widest">Prinsip: {pertemuan.tahapan.inti.merefleksiPrinsip.join(', ')}</span>
                        </div>
                        <div className="whitespace-pre-line text-sm leading-loose font-medium text-slate-800">
                          {formatWithBullets(pertemuan.tahapan.inti.merefleksi)}
                        </div>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-800 p-2 font-bold bg-slate-50">PENUTUP (10')</td>
                    <td className="border border-slate-800 p-2 whitespace-pre-line leading-relaxed italic text-slate-700">
                      {formatWithBullets(pertemuan.tahapan.penutup)}
                    </td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>

          {/* V. ASESMEN */}
          <table className="w-full border-collapse border-2 border-slate-800 mb-6">
            <thead>
              <tr className="bg-purple-800 text-white">
                <th colSpan={2} className="p-3 text-left uppercase font-black tracking-wider">V. ASESMEN</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="border border-slate-800 p-2 font-bold bg-purple-50 w-1/3">Asesmen Awal</td><td className="border border-slate-800 p-2 font-medium">{data.asesmen.awal}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-purple-50">Asesmen Proses (As & For)</td><td className="border border-slate-800 p-2 font-medium">{data.asesmen.proses}</td></tr>
              <tr><td className="border border-slate-800 p-2 font-bold bg-purple-50">Asesmen Akhir (Of)</td><td className="border border-slate-800 p-2 font-medium">{data.asesmen.akhir}</td></tr>
            </tbody>
          </table>

          {/* VI. LAMPIRAN */}
          <div className="border-2 border-slate-800">
            <div className="bg-rose-800 text-white p-3 uppercase font-black tracking-wider text-center">VI. LAMPIRAN</div>
            <div className="p-6 space-y-10">
              <section>
                <h4 className="font-black text-lg border-b-2 border-slate-800 pb-2 mb-4">A. Lembar Kerja Peserta Didik (LKPD)</h4>
                <div className="whitespace-pre-line text-sm bg-rose-50/50 p-6 rounded-2xl border-2 border-dashed border-rose-200 font-medium leading-loose">{data.lampiran.lkpd}</div>
              </section>
              
              <section>
                <h4 className="font-black text-lg border-b-2 border-slate-800 pb-2 mb-4">B. Rubrik Penilaian (Transformatif)</h4>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border-2 border-slate-800 text-[10px] leading-tight">
                    <thead className="bg-slate-800 text-white">
                      <tr>
                        <th className="border-2 border-slate-800 p-3 w-32">Aspek Penilaian</th>
                        <th className="border-2 border-slate-800 p-3">Perlu Bimbingan (0-60)</th>
                        <th className="border-2 border-slate-800 p-3">Cukup (61-75)</th>
                        <th className="border-2 border-slate-800 p-3">Baik (76-85)</th>
                        <th className="border-2 border-slate-800 p-3">Sangat Baik (86-100)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.lampiran.rubrikTable.map((row, i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                          <td className="border-2 border-slate-800 p-3 font-black bg-slate-100 uppercase">{row.aspek}</td>
                          <td className="border-2 border-slate-800 p-3">{row.kriteria.perluBimbingan}</td>
                          <td className="border-2 border-slate-800 p-3">{row.kriteria.cukup}</td>
                          <td className="border-2 border-slate-800 p-3">{row.kriteria.baik}</td>
                          <td className="border-2 border-slate-800 p-3">{row.kriteria.sangatBaik}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <section>
                  <h4 className="font-black border-b-2 border-slate-800 pb-2 mb-2">C. Remedial & Pengayaan</h4>
                  <p className="text-sm leading-relaxed">{data.lampiran.remedialPengayaan}</p>
                </section>
                <section>
                  <h4 className="font-black border-b-2 border-slate-800 pb-2 mb-2">D. Glosarium</h4>
                  <div className="text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">{data.lampiran.glosarium}</div>
                </section>
              </div>
              
              <section>
                <h4 className="font-black border-b-2 border-slate-800 pb-2 mb-2">E. Bahan Bacaan Guru & Peserta Didik</h4>
                <div className="text-sm bg-indigo-50/30 p-6 rounded-2xl border-2 border-indigo-100 whitespace-pre-line leading-loose">{data.lampiran.bahanBacaan}</div>
              </section>
              
              <section>
                <h4 className="font-black border-b-2 border-slate-800 pb-2 mb-2">F. Daftar Pustaka</h4>
                <p className="text-sm italic font-medium">{data.lampiran.daftarPustaka}</p>
              </section>
            </div>
          </div>
        </div>

        {/* SIGNATURE SECTION */}
        <div className="mt-24 grid grid-cols-2 w-full gap-20">
          <div className="text-center">
            <p className="mb-2 font-bold">Mengetahui,</p>
            <p className="mb-24">Kepala Sekolah</p>
            <p className="font-black underline uppercase text-lg leading-none">{principal.name}</p>
            <p className="text-sm mt-1 font-bold">NIP. {principal.nip}</p>
          </div>
          <div className="text-center">
            <p className="mb-2 italic text-slate-500 font-bold">Balung, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="mb-24 font-bold">Guru Mata Pelajaran</p>
            <p className="font-black underline uppercase text-lg leading-none">{teacher.name}</p>
            <p className="text-sm mt-1 font-bold">NIP. {teacher.nip}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [teachers, setTeachers] = useState<MasterTeacher[]>(INITIAL_TEACHERS);
  const [principals, setPrincipals] = useState<MasterPrincipal[]>(INITIAL_PRINCIPALS);
  const [loading, setLoading] = useState(false);
  const [generatedData, setGeneratedData] = useState<ModulAjarData | null>(null);
  const [testContent, setTestContent] = useState<TestContent | null>(null);
  const [activeTab, setActiveTab] = useState<'form' | 'master'>('form');

  const [form, setForm] = useState<ModulInput>({
    schoolName: 'SDN BALUNGKULON 03',
    teacherId: INITIAL_TEACHERS[0].id,
    principalId: INITIAL_PRINCIPALS[0].id,
    position: JABATAN_OPTIONS[0],
    level: 'SD',
    class: FASE_CLASSES[Fase.A][0],
    fase: Fase.A,
    subject: SUBJECT_OPTIONS[0],
    material: '',
    semester: Semester.Ganjil,
    meetings: 2,
    duration: '2 x 35 menit',
    dimensions: ['Keimanan & Ketakwaan', 'Penalaran Kritis']
  });

  const handleInputChange = (field: keyof ModulInput, value: any) => {
    setForm(prev => {
      const newForm = { ...prev, [field]: value };
      if (field === 'fase') {
        newForm.class = FASE_CLASSES[value as Fase][0];
      }
      return newForm;
    });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.material) {
      alert("Materi Pelajaran wajib diisi!");
      return;
    }
    setLoading(true);
    setGeneratedData(null);
    setTestContent(null);
    try {
      const selectedTeacher = teachers.find(t => t.id === form.teacherId)!;
      const data = await generateModulAjar(form, selectedTeacher.name, selectedTeacher.nip);
      setGeneratedData(data);
      setTimeout(() => {
        document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat menghubungi API. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTest = async (type: 'formatif' | 'sumatif') => {
    if (!generatedData) return;
    setLoading(true);
    try {
      const test = await generateTest(type, form.fase, form.subject, form.material, form.meetings);
      setTestContent(test);
      setTimeout(() => {
        document.getElementById('test-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    } catch (error) {
      console.error(error);
      alert("Gagal membuat soal tes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 selection:bg-indigo-100">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-white opacity-40"></div>

      <header className="bg-gradient-to-br from-indigo-700 via-purple-700 to-indigo-900 text-white py-14 px-4 shadow-2xl mb-12 no-print relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl"></div>
        
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-3 bg-white/10 px-4 py-2 rounded-full mb-6 backdrop-blur-md border border-white/20">
            <i className="fas fa-sparkles text-yellow-300"></i>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-100">AI-Powered Instructional Designer</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight drop-shadow-xl uppercase">
            Arsitek Modul Ajar Merdeka
          </h1>
          <p className="text-lg md:text-2xl font-light text-indigo-100 max-w-3xl mx-auto leading-relaxed">
            Platform transformatif untuk guru dalam merancang kurikulum masa depan dengan Framework Pembelajaran Mendalam (Deep Learning).
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4">
        <div className="flex gap-4 mb-10 no-print">
          <button 
            onClick={() => setActiveTab('form')}
            className={`flex-1 py-5 px-8 rounded-3xl font-black transition-all duration-500 flex items-center justify-center gap-4 shadow-xl border-b-4 ${activeTab === 'form' ? 'bg-white text-indigo-700 border-indigo-600 scale-[1.02]' : 'bg-white/50 text-slate-500 border-transparent hover:bg-white'}`}
          >
            <i className={`fas fa-file-signature text-2xl ${activeTab === 'form' ? 'text-indigo-600' : 'text-slate-400'}`}></i>
            <span className="text-lg uppercase tracking-wider font-black">Penyusun Modul</span>
          </button>
          <button 
            onClick={() => setActiveTab('master')}
            className={`flex-1 py-5 px-8 rounded-3xl font-black transition-all duration-500 flex items-center justify-center gap-4 shadow-xl border-b-4 ${activeTab === 'master' ? 'bg-white text-teal-700 border-teal-600 scale-[1.02]' : 'bg-white/50 text-slate-500 border-transparent hover:bg-white'}`}
          >
            <i className={`fas fa-database text-2xl ${activeTab === 'master' ? 'text-teal-600' : 'text-slate-400'}`}></i>
            <span className="text-lg uppercase tracking-wider font-black">Data Master</span>
          </button>
        </div>

        {activeTab === 'master' && (
          <MasterDataEditor 
            teachers={teachers} 
            principals={principals} 
            onUpdateTeachers={setTeachers} 
            onUpdatePrincipals={setPrincipals} 
          />
        )}

        {activeTab === 'form' && (
          <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-white/40 backdrop-blur-md no-print ring-1 ring-slate-200">
            <form onSubmit={handleGenerate} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-3 group">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-school text-indigo-500"></i> Satuan Pendidikan
                  </label>
                  <input 
                    className="w-full border-2 border-indigo-100 rounded-2xl p-4 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all bg-indigo-50/40 font-medium text-indigo-900 placeholder:text-indigo-300"
                    value={form.schoolName}
                    onChange={e => handleInputChange('schoolName', e.target.value)}
                    placeholder="Contoh: SDN BALUNGKULON 03"
                  />
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-user-chalkboard text-purple-500"></i> Guru Penyusun
                  </label>
                  <select 
                    className="w-full border-2 border-purple-100 rounded-2xl p-4 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all bg-purple-50/40 font-medium text-purple-900"
                    value={form.teacherId}
                    onChange={e => handleInputChange('teacherId', e.target.value)}
                  >
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-signature text-teal-500"></i> Kepala Sekolah
                  </label>
                  <select 
                    className="w-full border-2 border-teal-100 rounded-2xl p-4 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 outline-none transition-all bg-teal-50/40 font-medium text-teal-900"
                    value={form.principalId}
                    onChange={e => handleInputChange('principalId', e.target.value)}
                  >
                    {principals.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-id-badge text-orange-500"></i> Jabatan
                  </label>
                  <select 
                    className="w-full border-2 border-orange-100 rounded-2xl p-4 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 outline-none transition-all bg-orange-50/40 font-medium text-orange-900"
                    value={form.position}
                    onChange={e => handleInputChange('position', e.target.value)}
                  >
                    {JABATAN_OPTIONS.map(j => <option key={j} value={j}>{j}</option>)}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-layer-group text-rose-500"></i> Fase Kurikulum
                  </label>
                  <select 
                    className="w-full border-2 border-rose-200 rounded-2xl p-4 focus:border-rose-500 focus:ring-4 focus:ring-rose-100 outline-none transition-all bg-rose-50/40 font-black text-center text-rose-900"
                    value={form.fase}
                    onChange={e => handleInputChange('fase', e.target.value as Fase)}
                  >
                    {Object.values(Fase).map(f => <option key={f} value={f}>FASE {f}</option>)}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-door-open text-rose-400"></i> Kelas
                  </label>
                  <select 
                    className="w-full border-2 border-rose-100 rounded-2xl p-4 focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none transition-all bg-rose-50/20 font-medium text-rose-900"
                    value={form.class}
                    onChange={e => handleInputChange('class', e.target.value)}
                  >
                    {FASE_CLASSES[form.fase].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-book-open text-emerald-500"></i> Mata Pelajaran
                  </label>
                  <select 
                    className="w-full border-2 border-emerald-100 rounded-2xl p-4 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all bg-emerald-50/40 font-medium text-emerald-900"
                    value={form.subject}
                    onChange={e => handleInputChange('subject', e.target.value)}
                  >
                    {SUBJECT_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-3 md:col-span-2">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-pencil text-amber-500"></i> Topik / Materi Utama
                  </label>
                  <input 
                    className="w-full border-2 border-amber-200 rounded-2xl p-4 focus:border-amber-500 focus:ring-4 focus:ring-amber-100 outline-none transition-all bg-amber-50/40 font-bold text-amber-900 placeholder:text-amber-300 placeholder:font-normal"
                    value={form.material}
                    onChange={e => handleInputChange('material', e.target.value)}
                    placeholder="Misal: Operasi Hitung Penjumlahan Bilangan Bulat"
                    required
                  />
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-calendar-alt text-slate-500"></i> Semester
                  </label>
                  <select 
                    className="w-full border-2 border-slate-200 rounded-2xl p-4 focus:border-slate-500 focus:ring-4 focus:ring-slate-100 outline-none transition-all bg-slate-50 font-medium text-slate-900"
                    value={form.semester}
                    onChange={e => handleInputChange('semester', e.target.value)}
                  >
                    {Object.values(Semester).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-clock text-slate-500"></i> Jumlah Pertemuan
                  </label>
                  <input 
                    type="number"
                    className="w-full border-2 border-slate-200 rounded-2xl p-4 focus:border-slate-500 focus:ring-4 focus:ring-slate-100 outline-none transition-all bg-slate-50 font-medium text-slate-900"
                    value={form.meetings}
                    onChange={e => handleInputChange('meetings', parseInt(e.target.value) || 0)}
                  />
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                    <i className="fas fa-hourglass-half text-slate-500"></i> Durasi Per Sesi
                  </label>
                  <input 
                    className="w-full border-2 border-slate-200 rounded-2xl p-4 focus:border-slate-500 focus:ring-4 focus:ring-slate-100 outline-none transition-all bg-slate-50 font-medium text-slate-900 placeholder:text-slate-300"
                    value={form.duration}
                    onChange={e => handleInputChange('duration', e.target.value)}
                    placeholder="2 x 35 menit"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                  <i className="fas fa-heart text-rose-500"></i> Dimensi Profil Pelajar Pancasila (P3)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                  {DIMENSI_OPTIONS.map(dim => (
                    <label 
                      key={dim} 
                      className={`flex flex-col items-center justify-center p-4 rounded-3xl cursor-pointer border-2 transition-all duration-300 text-center gap-2 hover:translate-y-[-2px] ${form.dimensions.includes(dim) ? 'bg-indigo-600 text-white border-indigo-700 shadow-lg shadow-indigo-200' : 'bg-white border-slate-100 text-slate-500 hover:border-indigo-200'}`}
                    >
                      <input 
                        type="checkbox"
                        className="hidden"
                        checked={form.dimensions.includes(dim)}
                        onChange={e => {
                          const newDims = e.target.checked 
                            ? [...form.dimensions, dim]
                            : form.dimensions.filter(d => d !== dim);
                          handleInputChange('dimensions', newDims);
                        }}
                      />
                      <i className={`fas ${dim === 'Keimanan & Ketakwaan' ? 'fa-praying-hands' : dim === 'Kewargaan' ? 'fa-globe-asia' : dim === 'Penalaran Kritis' ? 'fa-brain' : dim === 'Kreativitas' ? 'fa-palette' : dim === 'Kolaborasi' ? 'fa-users' : dim === 'Kemandirian' ? 'fa-user' : dim === 'Kesehatan' ? 'fa-heartbeat' : 'fa-comments'} text-xl`}></i>
                      <span className="text-[10px] font-bold leading-tight uppercase tracking-tighter">{dim}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className={`w-full py-8 rounded-[2.5rem] text-2xl font-black shadow-2xl transition-all flex items-center justify-center gap-6 group relative overflow-hidden ${loading ? 'bg-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 text-white hover:scale-[1.01] active:scale-95'}`}
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                {loading ? <i className="fas fa-cog fa-spin"></i> : <i className="fas fa-magic group-hover:rotate-12 transition-transform"></i>}
                {loading ? 'MENGEVALUASI STRATEGI PEDAGOGIS...' : 'BANGUN MODUL AJAR SEKARANG'}
              </button>
            </form>
          </div>
        )}

        <div id="result-section" className="scroll-mt-10">
          {generatedData && (
            <>
              <ResultView 
                data={generatedData} 
                teacher={teachers.find(t => t.id === form.teacherId)!}
                principal={principals.find(p => p.id === form.principalId)!}
              />

              <div className="mt-12 flex flex-wrap gap-6 justify-center no-print">
                <button 
                  onClick={() => handleGenerateTest('formatif')}
                  className="bg-white border-4 border-amber-500 text-amber-600 px-10 py-5 rounded-[2rem] font-black shadow-xl hover:bg-amber-500 hover:text-white transition-all flex items-center gap-4 text-xl scale-100 hover:scale-105 active:scale-95"
                >
                  <i className="fas fa-file-invoice text-2xl"></i> GEN-AI TES FORMATIF
                </button>
                <button 
                  onClick={() => handleGenerateTest('sumatif')}
                  className="bg-white border-4 border-indigo-600 text-indigo-700 px-10 py-5 rounded-[2rem] font-black shadow-xl hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-4 text-xl scale-100 hover:scale-105 active:scale-95"
                >
                  <i className="fas fa-file-shield text-2xl"></i> GEN-AI TES SUMATIF
                </button>
              </div>

              <div id="test-section" className="mt-12 scroll-mt-10">
                {testContent && (
                  <div className="space-y-12">
                    {testContent.sessions.map((session, idx) => (
                      <div key={idx} className="bg-white p-12 rounded-[3rem] shadow-2xl border-t-[16px] border-indigo-700 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                          <i className="fas fa-vial text-9xl"></i>
                        </div>
                        
                        <h3 className="text-3xl font-black text-slate-800 text-center mb-10 uppercase tracking-tighter decoration-indigo-300 decoration-4 underline-offset-8 underline">
                          {testContent.title} - Sesi {session.sessionNumber}
                        </h3>
                        
                        <div className="grid grid-cols-2 gap-8 mb-12 p-6 bg-slate-50 rounded-3xl border-2 border-slate-100 font-bold">
                          <div className="space-y-4">
                            <div className="flex items-center gap-4">
                              <span className="w-20 text-slate-400 text-xs">NAMA :</span>
                              <span className="flex-1 border-b-2 border-slate-300 border-dotted h-6"></span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="w-20 text-slate-400 text-xs">NOMOR :</span>
                              <span className="flex-1 border-b-2 border-slate-300 border-dotted h-6"></span>
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div className="flex items-center gap-4">
                              <span className="w-20 text-slate-400 text-xs">KELAS :</span>
                              <span className="text-indigo-600">{form.class}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="w-20 text-slate-400 text-xs">FASE :</span>
                              <span className="text-indigo-600">{testContent.phase}</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-8">
                          {session.questions.map((q, i) => (
                            <div key={i} className="flex gap-6 group">
                              <div className="flex-none w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black group-hover:bg-indigo-600 group-hover:text-white transition-colors">{i + 1}</div>
                              <div className="flex-1 pt-1 leading-relaxed text-slate-800 font-medium whitespace-pre-line border-b border-slate-50 pb-6">{q}</div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-20 p-8 bg-indigo-900 text-white rounded-[2rem] shadow-inner no-print">
                          <h4 className="font-black mb-4 flex items-center gap-3 text-xl">
                            <i className="fas fa-key text-yellow-300"></i> KUNCI JAWABAN (SESI {session.sessionNumber})
                          </h4>
                          <div className="text-sm opacity-90 whitespace-pre-line leading-loose bg-white/5 p-6 rounded-2xl border border-white/10">{session.answers}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>

      {loading && (
        <div className="fixed inset-0 bg-indigo-950/80 backdrop-blur-md z-[100] flex flex-col items-center justify-center text-white p-6">
          <div className="relative">
            <div className="w-32 h-32 border-4 border-white/20 border-t-indigo-400 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <i className="fas fa-brain text-4xl animate-pulse"></i>
            </div>
          </div>
          <div className="mt-12 text-center space-y-4 max-w-sm">
            <h2 className="text-3xl font-black tracking-tight animate-bounce uppercase">Memproses Modul Ajar...</h2>
            <p className="text-indigo-200 font-light leading-relaxed">
              Arsitek AI kami sedang menyusun strategi pembelajaran transformatif Kurikulum Merdeka.
            </p>
          </div>
        </div>
      )}

      <footer className="mt-20 border-t border-slate-200 py-10 no-print">
        <div className="max-w-6xl mx-auto px-4 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
          &copy; {new Date().getFullYear()} Arsitek Modul Ajar Merdeka • SDN BALUNGKULON 03 • AI Powered Solution
        </div>
      </footer>
    </div>
  );
}
