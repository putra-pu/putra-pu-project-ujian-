import { useState, useEffect, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2, Edit2, Calendar, Clock, Play } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export default function ExamsManager({ role, userId }: { role: string; userId: string }) {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(60);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const navigate = useNavigate();

  useEffect(() => {
    fetchExams();
  }, []);

  async function fetchExams() {
    try {
      let query = supabase.from('ujian').select('*');
      if (role === 'guru') {
        query = query.eq('created_by', userId);
      }
      const { data, error } = await query.order('tanggal', { ascending: false });
      if (error) throw error;
      setExams(data || []);
    } catch (err) {
      console.error('Error fetching exams:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    try {
      const { error } = await supabase.from('ujian').insert({
        title,
        durasi: duration,
        tanggal: date,
        created_by: userId,
      });
      if (error) throw error;
      setTitle('');
      setShowForm(false);
      fetchExams();
    } catch (err) {
      console.error('Error creating exam:', err);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus ujian ini? Semua soal dan nilai terkait akan hilang.')) return;
    try {
      const { error } = await supabase.from('ujian').delete().eq('id', id);
      if (error) throw error;
      fetchExams();
    } catch (err) {
      console.error('Error deleting exam:', err);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold flex items-center gap-3 text-text-dark">
          <FileText className="text-primary" size={20} />
          Daftar Ujian
        </h3>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-white px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-primary-dark transition-all shadow-sm text-sm"
        >
          {showForm ? 'Batal' : (
            <>
              <Plus size={18} />
              Buat Ujian Baru
            </>
          )}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="data-section space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider ml-1">Nama Ujian</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: UTS Matematika"
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-primary/10 outline-none text-sm font-medium"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider ml-1">Durasi (Menit)</label>
              <input 
                type="number" 
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-primary/10 outline-none text-sm font-medium"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider ml-1">Tanggal Pelaksanaan</label>
              <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-primary/10 outline-none text-sm font-medium cursor-pointer"
                required
              />
            </div>
          </div>
          <button type="submit" className="w-full bg-text-dark text-white py-3.5 rounded-lg font-bold hover:bg-black transition-all shadow-sm text-sm tracking-tight">
            Simpan Konfigurasi Ujian
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam) => (
          <div key={exam.id} className="stat-card">
            <div className="flex justify-between items-start mb-4">
              <h4 className="text-[17px] font-bold text-text-dark line-clamp-1">{exam.title}</h4>
              <div className="flex gap-1">
                <button onClick={() => handleDelete(exam.id)} className="p-1.5 text-text-muted hover:text-primary transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <div className="space-y-2.5 text-[13px] text-text-muted mb-6 font-medium">
              <div className="flex items-center gap-2.5">
                <Calendar size={14} className="text-primary/60" />
                {format(new Date(exam.tanggal), 'dd MMMM yyyy')}
              </div>
              <div className="flex items-center gap-2.5">
                <Clock size={14} className="text-primary/60" />
                {exam.durasi} Menit
              </div>
            </div>
            <button 
              className="w-full py-2.5 rounded-lg border border-border-subtle hover:bg-slate-50 font-bold text-[13px] text-text-dark transition-all flex items-center justify-center gap-2"
            >
              <Edit2 size={14} className="text-primary" />
              Kelola Soal
            </button>
          </div>
        ))}
      </div>

      {!loading && exams.length === 0 && !showForm && (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
          <p className="text-slate-400">Belum ada ujian yang dibuat.</p>
        </div>
      )}
    </div>
  );
}

import { FileText } from 'lucide-react';
