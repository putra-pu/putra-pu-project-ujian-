import { useState, useEffect, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2, Edit2, Search, UserCheck } from 'lucide-react';

export default function StudentManager() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [nis, setNis] = useState('');
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    try {
      const { data, error } = await supabase.from('siswa').select('*').order('nama');
      if (error) throw error;
      setStudents(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      if (editingId) {
        await supabase.from('siswa').update({ nis, nama, kelas }).eq('id', editingId);
      } else {
        await supabase.from('siswa').insert({ nis, nama, kelas });
      }
      resetForm();
      fetchStudents();
    } catch (err) {
      console.error(err);
    }
  }

  function resetForm() {
    setNis('');
    setNama('');
    setKelas('');
    setEditingId(null);
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus data siswa ini?')) return;
    await supabase.from('siswa').delete().eq('id', id);
    fetchStudents();
  }

  const filtered = students.filter(s => 
    s.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.nis.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Cari NIS atau Nama..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border-none px-12 py-3 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary-dark transition-all shadow-lg shadow-primary/20"
        >
          {showForm ? 'Batal' : <><Plus size={20} /> Tambah Siswa</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl space-y-6 shadow-xl shadow-slate-200/50 border border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">NIS (Nomor Induk Siswa)</label>
              <input type="text" value={nis} onChange={e => setNis(e.target.value)} className="w-full bg-slate-50 px-5 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/20" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Nama Lengkap</label>
              <input type="text" value={nama} onChange={e => setNama(e.target.value)} className="w-full bg-slate-50 px-5 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/20" required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Kelas</label>
              <input type="text" value={kelas} onChange={e => setKelas(e.target.value)} placeholder="Contoh: XII TKJ 1" className="w-full bg-slate-50 px-5 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/20" required />
            </div>
          </div>
          <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-black transition-all">
            {editingId ? 'Simpan Perubahan' : 'Daftarkan Siswa'}
          </button>
        </form>
      )}

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-slate-400 text-xs font-bold uppercase tracking-widest border-b border-slate-50">
              <th className="px-8 py-5">NIS</th>
              <th className="px-8 py-5">Nama</th>
              <th className="px-8 py-5">Kelas</th>
              <th className="px-8 py-5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map(s => (
              <tr key={s.id} className="group hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-5 font-mono text-slate-500">{s.nis}</td>
                <td className="px-8 py-5 font-bold text-slate-800">{s.nama}</td>
                <td className="px-8 py-5"><span className="bg-slate-100 px-3 py-1 rounded-lg text-sm font-bold text-slate-500">{s.kelas}</span></td>
                <td className="px-8 py-5 text-right space-x-2">
                  <button 
                    onClick={() => {
                      setEditingId(s.id);
                      setNis(s.nis);
                      setNama(s.nama);
                      setKelas(s.kelas);
                      setShowForm(true);
                    }}
                    className="p-2 text-slate-300 hover:text-primary transition-colors"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(s.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-20 text-slate-300">Data siswa tidak ditemukan.</div>
        )}
      </div>
    </div>
  );
}
