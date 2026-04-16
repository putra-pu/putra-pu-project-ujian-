import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { GraduationCap, TrendingUp, Users, FileText } from 'lucide-react';

export default function ResultsOverview({ role, userId }: { role: string; userId: string }) {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState<any[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>('all');

  useEffect(() => {
    fetchExams();
    fetchResults();
  }, [role, userId]);

  async function fetchExams() {
    const query = supabase.from('ujian').select('id, title');
    if (role === 'guru') query.eq('created_by', userId);
    const { data } = await query;
    setExams(data || []);
  }

  async function fetchResults() {
    setLoading(true);
    try {
      let query = supabase
        .from('nilai')
        .select(`
          *,
          ujian (title, durasi),
          siswa (nama, kelas, nis)
        `);

      if (selectedExamId !== 'all') {
        query = query.eq('ujian_id', selectedExamId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      setResults(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchResults();
  }, [selectedExamId]);

  const avgScore = results.length > 0 ? (results.reduce((acc, r) => acc + r.skor, 0) / results.length).toFixed(1) : 0;
  const passCount = results.filter(r => r.skor >= 75).length;

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card flex items-center gap-6">
          <div className="w-12 h-12 bg-primary/5 text-primary rounded-lg flex items-center justify-center border border-primary/10">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-text-muted text-[11px] font-bold uppercase tracking-wider mb-0.5">Rata-rata Nilai</p>
            <h4 className="text-2xl font-bold text-text-dark">{avgScore}</h4>
          </div>
        </div>
        <div className="stat-card flex items-center gap-6">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-lg flex items-center justify-center border border-green-100">
            <Users size={24} />
          </div>
          <div>
            <p className="text-text-muted text-[11px] font-bold uppercase tracking-wider mb-0.5">Lulus KKM (75+)</p>
            <h4 className="text-2xl font-bold text-text-dark">{passCount} <span className="text-xs font-medium text-text-muted">Siswa</span></h4>
          </div>
        </div>
        <div className="stat-card flex items-center gap-6">
          <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-lg flex items-center justify-center border border-slate-100">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-text-muted text-[11px] font-bold uppercase tracking-wider mb-0.5">Total Submission</p>
            <h4 className="text-2xl font-bold text-text-dark">{results.length}</h4>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-xl border border-border-subtle shadow-sm flex items-center gap-4">
        <span className="text-[12px] font-bold text-text-muted ml-2 uppercase tracking-wider">Filter Ujian:</span>
        <select 
          value={selectedExamId}
          onChange={(e) => setSelectedExamId(e.target.value)}
          className="bg-slate-50 border border-slate-100 px-4 py-2 rounded-lg text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none cursor-pointer"
        >
          <option value="all">Semua Ujian</option>
          {exams.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="data-section p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-text-muted text-[11px] font-bold uppercase tracking-wider border-b border-border-subtle">
              <th className="px-8 py-4">Siswa</th>
              <th className="px-8 py-4">NIS / Kelas</th>
              <th className="px-8 py-4">Ujian</th>
              <th className="px-8 py-4 text-center">Skor</th>
              <th className="px-8 py-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {results.map(r => (
              <tr key={r.id} className="group hover:bg-slate-50/50">
                <td className="px-8 py-4 font-bold text-text-dark text-sm">{r.siswa?.nama}</td>
                <td className="px-8 py-4">
                  <p className="text-xs text-text-muted font-mono">{r.siswa?.nis}</p>
                  <p className="text-[10px] text-text-muted font-bold uppercase">{r.siswa?.kelas}</p>
                </td>
                <td className="px-8 py-4 text-text-dark text-xs font-medium">{r.ujian?.title}</td>
                <td className="px-8 py-4 text-center">
                  <span className={cn(
                    "inline-block px-3 py-1 rounded-md text-[16px] font-black",
                    r.skor >= 75 ? "text-green-600 bg-green-50" : "text-primary bg-primary/5"
                  )}>
                    {Math.round(r.skor)}
                  </span>
                </td>
                <td className="px-8 py-4 text-right">
                  {r.skor >= 75 ? (
                    <span className="badge badge-success">LULUS</span>
                  ) : (
                    <span className="badge badge-warning">REMEDIAL</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {results.length === 0 && !loading && (
          <div className="text-center py-20 text-slate-300">Belum ada data nilai.</div>
        )}
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
