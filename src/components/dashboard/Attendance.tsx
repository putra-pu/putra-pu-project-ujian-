import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Clock, CheckCircle2, XCircle, HelpCircle, FileText } from 'lucide-react';
import { format } from 'date-fns';

type AttendanceType = 'staff' | 'student';

export default function Attendance({ type, role, userId }: { type: AttendanceType; role: string; userId: string }) {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [todayRecord, setTodayRecord] = useState<any>(null);

  const table = type === 'staff' ? 'absensi_karyawan' : 'absensi_siswa';
  const idField = type === 'staff' ? 'user_id' : 'siswa_id';

  useEffect(() => {
    fetchRecords();
  }, [type, userId]);

  async function fetchRecords() {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      const { data, error } = await supabase
        .from(table)
        .select(`*, ${type === 'staff' ? 'users(name)' : 'siswa(nama)'}`)
        .order('tanggal', { ascending: false });

      if (error) throw error;
      setRecords(data || []);

      const todayLog = data?.find(r => r.tanggal === today && r[idField] === userId);
      setTodayRecord(todayLog);
    } catch (err) {
      console.error('Error fetching attendance:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAttendance(status: string) {
    setSubmitting(true);
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      const { error } = await supabase.from(table).insert({
        [idField]: userId,
        tanggal: today,
        status,
      });
      if (error) throw error;
      fetchRecords();
    } catch (err) {
      console.error('Error saving attendance:', err);
    } finally {
      setSubmitting(false);
    }
  }

  const statusMap = {
    hadir: { color: 'text-green-600 bg-green-50', icon: CheckCircle2, label: 'Hadir' },
    izin: { color: 'text-blue-600 bg-blue-50', icon: HelpCircle, label: 'Izin' },
    sakit: { color: 'text-amber-600 bg-amber-50', icon: Clock, label: 'Sakit' },
    alfa: { color: 'text-red-600 bg-red-50', icon: XCircle, label: 'Tidak Hadir' },
  };

  return (
    <div className="space-y-8">
      {/* Action Card */}
      {!loading && !todayRecord && (
        <div className="bg-primary text-white p-10 rounded-[2.5rem] shadow-xl shadow-primary/20 text-center space-y-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Clock size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-bold mb-2">Absensi Hari Ini</h3>
            <p className="text-primary-light/80">Silakan pilih status kehadiran Anda untuk tanggal {format(new Date(), 'dd MMMM yyyy')}.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {Object.entries(statusMap).map(([key, config]) => (
              <button
                key={key}
                disabled={submitting}
                onClick={() => handleAttendance(key)}
                className="bg-white text-slate-800 px-6 py-3 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center gap-2"
              >
                <config.icon size={18} className={config.color.split(' ')[0]} />
                {config.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {todayRecord && (
        <div className="bg-green-500 text-white p-8 rounded-[2.5rem] shadow-xl shadow-green-500/20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-green-100 text-sm font-medium">Absensi Tercatat</p>
              <h3 className="text-xl font-bold">Terima kasih, Anda {todayRecord.status}.</h3>
            </div>
          </div>
          <p className="text-green-100 font-bold">{format(new Date(), 'HH:mm')} WIB</p>
        </div>
      )}

      {/* History List */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
          <FileText className="text-slate-400" />
          Riwayat Absensi {type === 'staff' ? 'Karyawan' : 'Siswa'}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-slate-400 text-xs font-bold uppercase tracking-widest border-b border-slate-50">
                <th className="pb-4 pt-2">Nama</th>
                <th className="pb-4 pt-2">Tanggal</th>
                <th className="pb-4 pt-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {records.map((r) => {
                const config = statusMap[r.status as keyof typeof statusMap];
                return (
                  <tr key={r.id}>
                    <td className="py-4 font-bold text-slate-700">
                      {type === 'staff' ? r.users?.name : r.siswa?.nama}
                    </td>
                    <td className="py-4 text-slate-500">{format(new Date(r.tanggal), 'dd/MM/yyyy')}</td>
                    <td className="py-4">
                      <div className={cn("inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold", config.color)}>
                        <config.icon size={14} />
                        {config.label}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {records.length === 0 && !loading && (
            <div className="text-center py-10 text-slate-300">Belum ada riwayat absensi.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
