import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Calendar, Clock, PlayCircle, Lock } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

export default function StudentExams({ userId }: { userId: string }) {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchExams() {
      try {
        const { data, error } = await supabase
          .from('ujian')
          .select('*')
          .order('tanggal', { ascending: true });
        
        if (error) throw error;
        
        // Filter exams for today or future if needed, or all active
        setExams(data || []);
      } catch (err) {
        console.error('Error fetching exams:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchExams();
  }, [userId]);

  if (loading) return <div>Memuat daftar ujian...</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 card-hover">
            <div className="bg-slate-100 w-12 h-12 rounded-xl flex items-center justify-center text-slate-500 mb-6 font-bold">
              {exam.title.charAt(0)}
            </div>
            <h3 className="text-xl font-bold mb-2">{exam.title}</h3>
            
            <div className="space-y-3 text-sm text-slate-500 mb-8">
              <div className="flex items-center gap-2">
                <Calendar size={16} />
                {format(new Date(exam.tanggal), 'dd MMMM yyyy')}
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} />
                Durasi: {exam.durasi} Menit
              </div>
            </div>

            <Link 
              to={`/exam/${exam.id}`}
              className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
            >
              <PlayCircle size={20} />
              Ikuti Ujian
            </Link>
          </div>
        ))}
        {exams.length === 0 && (
          <div className="col-span-full py-20 bg-white rounded-[2rem] border border-dashed text-center text-slate-400">
            Belum ada jadwal ujian yang tersedia untuk Anda.
          </div>
        )}
      </div>
    </div>
  );
}
