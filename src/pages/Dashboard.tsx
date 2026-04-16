import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  Users, 
  UserSquare2, 
  Clock, 
  ClipboardList, 
  LogOut, 
  Menu, 
  X,
  GraduationCap,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Components
import ExamsManager from '../components/dashboard/ExamsManager';
import Attendance from '../components/dashboard/Attendance';
import QuestionBank from '../components/dashboard/QuestionBank';
import StudentExams from '../components/dashboard/StudentExams';
import StudentManager from '../components/dashboard/StudentManager';
import UserManager from '../components/dashboard/UserManager';
import ResultsOverview from '../components/dashboard/ResultsOverview';

// Helper for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Sub-pages Overview
const StatsCard = ({ title, value, icon: Icon, color }: any) => (
  <div className="stat-card flex items-center justify-between">
    <div>
      <p className="text-text-muted text-[13px] mb-2 font-medium">{title}</p>
      <h4 className="text-[28px] font-bold text-text-dark leading-tight">{value}</h4>
    </div>
    <div className={cn("p-3 rounded-xl text-white shadow-md shrink-0", color)}>
      <Icon size={22} />
    </div>
  </div>
);

const AdminOverview = ({ session }: { session: Session }) => {
  const [stats, setStats] = useState({ exams: 0, students: 0, questions: 0 });

  useEffect(() => {
    async function loadStats() {
      const { count: examCount } = await supabase.from('ujian').select('*', { count: 'exact', head: true });
      const { count: studentCount } = await supabase.from('siswa').select('*', { count: 'exact', head: true });
      const { count: questionCount } = await supabase.from('soal').select('*', { count: 'exact', head: true });
      setStats({ exams: examCount || 0, students: studentCount || 0, questions: questionCount || 0 });
    }
    loadStats();
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard title="Total Ujian" value={stats.exams} icon={FileText} color="bg-primary shadow-primary/20" />
        <StatsCard title="Total Siswa" value={stats.students} icon={Users} color="bg-blue-600 shadow-blue-600/20" />
        <StatsCard title="Bank Soal" value={stats.questions} icon={BookOpen} color="bg-slate-800 shadow-slate-800/20" />
      </div>

      <div className="data-section">
        <h3 className="text-base font-semibold mb-6 flex items-center gap-3">
          <Calendar size={20} className="text-primary" />
          Aktivitas Ujian Terbaru
        </h3>
        <p className="text-text-muted text-center py-10 text-sm">Memuat log aktivitas terbaru...</p>
      </div>
    </div>
  );
};

const StudentOverview = ({ userId }: { userId: string }) => {
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    async function loadResults() {
      const { data } = await supabase
        .from('nilai')
        .select('*, ujian(title)')
        .eq('siswa_id', userId)
        .order('created_at', { ascending: false })
        .limit(5);
      setResults(data || []);
    }
    loadResults();
  }, [userId]);

  return (
    <div className="space-y-10">
      <div className="bg-primary text-white p-10 rounded-[2.5rem] shadow-xl shadow-primary/20">
        <h2 className="text-2xl font-bold mb-2">Semangat Belajar!</h2>
        <p className="text-primary-light/80">Cek jadwal ujian Anda dan mulailah mengerjakan soal tepat waktu.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-3">
            <GraduationCap className="text-primary" />
            Nilai Terakhir
          </h3>
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
            {results.map(r => (
              <div key={r.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="font-bold text-slate-800">{r.ujian?.title}</p>
                  <p className="text-xs text-slate-400">{format(new Date(r.created_at), 'dd MMM yyyy')}</p>
                </div>
                <div className="text-2xl font-black text-primary">{Math.round(r.skor)}</div>
              </div>
            ))}
            {results.length === 0 && <p className="text-center text-slate-400 py-6">Belum ada riwayat nilai.</p>}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-3">
            <Clock className="text-primary" />
            Pengingat Ujian
          </h3>
          <div className="bg-white p-10 rounded-[2rem] border border-slate-100 shadow-sm text-center">
            <AlertCircle size={40} className="text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400">Tidak ada ujian yang dimulai dalam 1 jam ke depan.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface DashboardProps {
  session: Session;
}

export default function Dashboard({ session }: DashboardProps) {
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    async function getProfile() {
      try {
        const { data, error } = await supabase
          .from('users')
          .select('role')
          .eq('id', session.user.id)
          .single();

        if (error) {
          // If profile doesn't exist, create a default one (e.g., student) or admin if first user
          const { count } = await supabase.from('users').select('*', { count: 'exact', head: true });
          const newRole = (count || 0) === 0 ? 'admin' : 'siswa';
          
          await supabase.from('users').insert({ 
            id: session.user.id, 
            name: session.user.email?.split('@')[0] || 'User',
            role: newRole 
          });
          setRole(newRole);
        } else {
          setRole(data.role);
        }
      } catch (err) {
        console.error('Error loading role:', err);
      } finally {
        setLoading(false);
      }
    }

    getProfile();
  }, [session]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const navItems = {
    admin: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
      { label: 'Ujian', icon: FileText, path: '/app/exams' },
      { label: 'Soal', icon: BookOpen, path: '/app/bank-soal' },
      { label: 'Siswa', icon: Users, path: '/app/students' },
      { label: 'Users', icon: UserSquare2, path: '/app/users' },
      { label: 'Absen Karyawan', icon: Clock, path: '/app/attendance-staff' },
      { label: 'Absen Siswa', icon: ClipboardList, path: '/app/attendance-students' },
      { label: 'Rekap Nilai', icon: GraduationCap, path: '/app/results' },
    ],
    guru: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
      { label: 'Bank Soal', icon: BookOpen, path: '/app/bank-soal' },
      { label: 'Ujian', icon: FileText, path: '/app/exams' },
      { label: 'Nilai', icon: GraduationCap, path: '/app/results' },
      { label: 'Absensi Siswa', icon: ClipboardList, path: '/app/attendance-students' },
      { label: 'Absensi Diri', icon: Clock, path: '/app/attendance-staff' },
    ],
    tk: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
      { label: 'Absensi Karyawan', icon: Clock, path: '/app/attendance-staff' },
    ],
    siswa: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
      { label: 'Ujian Saya', icon: FileText, path: '/app/my-exams' },
      { label: 'Riwayat Nilai', icon: GraduationCap, path: '/app/my-results' },
      { label: 'Absensi', icon: Clock, path: '/app/my-attendance' },
    ],
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const items = navItems[role as keyof typeof navItems] || [];

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:static inset-y-0 left-0 bg-sidebar w-60 z-50 transform transition-transform duration-300 border-r border-border-subtle h-screen shadow-sm",
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="h-full flex flex-col py-6">
          <div className="px-6 flex items-center gap-3 mb-8 shrink-0">
            <div className="bg-primary w-8 h-8 rounded-md text-white flex items-center justify-center font-bold text-lg">
              P
            </div>
            <span className="text-lg font-extrabold tracking-tight text-text-dark">SMK Prima Unggul</span>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 custom-scrollbar">
            {role === 'admin' && <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider px-3 mb-2 mt-4">MENU UTAMA</div>}
            {items.map((item, idx) => {
              // Add simple section labels for admin
              const showAdminLabel = role === 'admin' && idx === 4;
              const showAttendanceLabel = role === 'admin' && idx === 5;
              
              return (
                <div key={item.path}>
                  {showAdminLabel && <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider px-3 mb-2 mt-4">ADMINISTRASI</div>}
                  {showAttendanceLabel && <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider px-3 mb-2 mt-4">KEHADIRAN</div>}
                  <Link
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-all group mb-1",
                      location.pathname === item.path 
                        ? "bg-primary-light text-primary" 
                        : "text-text-dark hover:bg-slate-100"
                    )}
                  >
                    <item.icon size={18} className={cn(
                      location.pathname === item.path ? "text-primary" : "text-text-muted group-hover:text-text-dark"
                    )} />
                    {item.label}
                  </Link>
                </div>
              );
            })}
          </nav>

          <div className="px-3 pt-6 border-t border-border-subtle shrink-0">
            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 font-semibold text-[14px] w-full hover:bg-red-50 transition-colors"
            >
              <LogOut size={18} />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto h-screen flex flex-col">
        {/* Header */}
        <header className="bg-white/90 backdrop-blur-md sticky top-0 z-30 px-8 h-16 border-b border-border-subtle flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 text-text-muted"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>
            <h2 className="text-[18px] font-semibold text-text-dark">
              {items.find(i => i.path === location.pathname)?.label || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden sm:block text-right">
              <p className="text-[14px] font-semibold text-text-dark truncate max-w-[150px]">{session.user.email?.split('@')[0]}</p>
              <p className="text-[11px] font-medium text-text-muted capitalize">{role}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="px-3 py-1.5 border border-border-subtle rounded-md text-[13px] font-semibold text-text-dark hover:bg-slate-50 transition-all"
            >
              Keluar
            </button>
          </div>
        </header>

        {/* Dashboard Content Area */}
        <div className="p-8 flex-1 overflow-y-auto">
          <Routes>
            <Route index element={
              role === 'admin' ? <AdminOverview session={session} /> :
              role === 'guru' ? <AdminOverview session={session} /> : // Similar view for teachers
              role === 'tk' ? <StatsCard title="Absensi Anda" value="Aktif" icon={Clock} color="bg-primary/80" /> :
              <StudentOverview userId={session.user.id} />
            } />
            
            {/* Roles Specific Routes */}
            {(role === 'admin' || role === 'guru') && (
              <>
                <Route path="exams" element={<ExamsManager role={role} userId={session.user.id} />} />
                <Route path="bank-soal" element={<QuestionBank role={role} userId={session.user.id} />} />
                <Route path="results" element={<ResultsOverview role={role} userId={session.user.id} />} />
              </>
            )}

            {role === 'admin' && (
              <>
                <Route path="students" element={<StudentManager />} />
                <Route path="users" element={<UserManager />} />
              </>
            )}

            <Route path="attendance-staff" element={<Attendance type="staff" role={role!} userId={session.user.id} />} />
            <Route path="attendance-students" element={<Attendance type="student" role={role!} userId={session.user.id} />} />
            
            {role === 'siswa' && (
              <>
                <Route path="my-exams" element={<StudentExams userId={session.user.id} />} />
                <Route path="my-attendance" element={<Attendance type="student" role={role!} userId={session.user.id} />} />
                <Route path="my-results" element={<div className="bg-white p-10 rounded-3xl">Fitur Rekap Nilai Siswa</div>} />
              </>
            )}

            <Route path="*" element={<div className="p-12 text-center text-slate-400">Modul sedang disiapkan</div>} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function format(date: Date, str: string) {
  // Simple format helper
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
