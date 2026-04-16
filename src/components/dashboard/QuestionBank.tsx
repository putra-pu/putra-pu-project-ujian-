import { useState, useEffect, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2, Edit2, Search, FileText } from 'lucide-react';

export default function QuestionBank({ role, userId }: { role: string; userId: string }) {
  const [exams, setExams] = useState<any[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Form State
  const [pertanyaan, setPertanyaan] = useState('');
  const [opsiA, setOpsiA] = useState('');
  const [opsiB, setOpsiB] = useState('');
  const [opsiC, setOpsiC] = useState('');
  const [opsiD, setOpsiD] = useState('');
  const [jawabanBenar, setJawabanBenar] = useState('a');

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedExamId) {
      fetchQuestions();
    } else {
      setQuestions([]);
    }
  }, [selectedExamId]);

  async function fetchExams() {
    const query = supabase.from('ujian').select('id, title');
    if (role === 'guru') query.eq('created_by', userId);
    const { data } = await query;
    setExams(data || []);
    if (data && data.length > 0) setSelectedExamId(data[0].id);
  }

  async function fetchQuestions() {
    setLoading(true);
    const { data } = await supabase.from('soal').select('*').eq('ujian_id', selectedExamId);
    setQuestions(data || []);
    setLoading(false);
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!selectedExamId) return;

    try {
      const { error } = await supabase.from('soal').insert({
        ujian_id: selectedExamId,
        pertanyaan,
        opsi_a: opsiA,
        opsi_b: opsiB,
        opsi_c: opsiC,
        opsi_d: opsiD,
        jawaban_benar: jawabanBenar,
      });

      if (error) throw error;
      setPertanyaan(''); setOpsiA(''); setOpsiB(''); setOpsiC(''); setOpsiD('');
      setShowForm(false);
      fetchQuestions();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus soal ini?')) return;
    await supabase.from('soal').delete().eq('id', id);
    fetchQuestions();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col md:flex-row gap-6 items-center">
        <div className="flex-1 w-full space-y-2">
          <label className="text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Pilih Ujian</label>
          <select 
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="w-full bg-slate-50 border-none px-5 py-4 rounded-2xl font-bold focus:ring-2 focus:ring-primary/20 outline-none"
          >
            {exams.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="w-full md:w-auto bg-slate-900 border border-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-black transition-all flex items-center justify-center gap-2"
        >
          {showForm ? 'Tutup Form' : <><Plus size={20} /> Tambah Soal Baru</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Pertanyaan</label>
            <textarea 
              value={pertanyaan}
              onChange={(e) => setPertanyaan(e.target.value)}
              className="w-full bg-slate-50 border-none px-6 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 min-h-[120px]"
              placeholder="Tuliskan pertanyaan di sini..."
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(['a', 'b', 'c', 'd']).map(letter => (
              <div key={letter} className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Opsi {letter.toUpperCase()}</label>
                <input 
                  type="text" 
                  value={letter === 'a' ? opsiA : letter === 'b' ? opsiB : letter === 'c' ? opsiC : opsiD}
                  onChange={(e) => {
                    if (letter === 'a') setOpsiA(e.target.value);
                    else if (letter === 'b') setOpsiB(e.target.value);
                    else if (letter === 'c') setOpsiC(e.target.value);
                    else setOpsiD(e.target.value);
                  }}
                  className="w-full bg-slate-50 border-none px-6 py-4 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>
            ))}
          </div>

          <div className="space-y-2 max-w-xs">
            <label className="text-sm font-bold text-slate-700">Jawaban Benar</label>
            <select 
              value={jawabanBenar}
              onChange={(e) => setJawabanBenar(e.target.value)}
              className="w-full bg-slate-50 border-none px-6 py-4 rounded-2xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="a">OPSI A</option>
              <option value="b">OPSI B</option>
              <option value="c">OPSI C</option>
              <option value="d">OPSI D</option>
            </select>
          </div>

          <button type="submit" className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/20">
            Simpan Soal Ke Bank Soal
          </button>
        </form>
      )}

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <div key={q.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex gap-6 group">
            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center font-bold text-slate-400 shrink-0">
              {idx + 1}
            </div>
            <div className="flex-1">
              <p className="text-lg font-medium text-slate-800 mb-6">{q.pertanyaan}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                {['a', 'b', 'c', 'd'].map(l => (
                  <div key={l} className={cn("px-4 py-2 rounded-xl text-sm border", q.jawaban_benar === l ? "bg-green-50 border-green-200 text-green-700 font-bold" : "bg-white border-slate-100 text-slate-500")}>
                    <span className="opacity-50 mr-2">{l.toUpperCase()}.</span> {q[`opsi_${l}`]}
                  </div>
                ))}
              </div>
            </div>
            <button onClick={() => handleDelete(q.id)} className="p-2 text-slate-200 hover:text-red-500 transition-colors self-start opacity-0 group-hover:opacity-100">
               <Trash2 size={20} />
            </button>
          </div>
        ))}
        {questions.length === 0 && !loading && (
          <div className="text-center py-20 text-slate-300 italic">Belum ada soal untuk ujian ini.</div>
        )}
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
