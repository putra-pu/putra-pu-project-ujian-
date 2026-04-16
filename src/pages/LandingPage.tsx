import { Link } from 'react-router-dom';
import { LogIn, GraduationCap, Users, BookOpen, Clock, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export default function LandingPage() {
  const jurusan = [
    { name: 'TKJ', desc: 'Teknik Komputer & Jaringan' },
    { name: 'DKV', desc: 'Desain Komunikasi Visual' },
    { name: 'AK', desc: 'Akuntansi' },
    { name: 'BC', desc: 'Broadcasting' },
    { name: 'MPLB', desc: 'Manajemen Perkantoran & Layanan Bisnis' },
    { name: 'BD', desc: 'Bisnis Digital' },
  ];

  return (
    <div className="min-h-screen bg-bg-main selection:bg-primary/20">
      {/* Navigation */}
      <nav className="border-b border-border-subtle bg-white">
        <div className="container mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-primary w-8 h-8 rounded-md text-white flex items-center justify-center font-bold">
              P
            </div>
            <span className="text-lg font-extrabold tracking-tight text-text-dark">SMK Prima Unggul</span>
          </div>
          <Link 
            to="/login"
            className="flex items-center gap-2 bg-primary text-white px-5 py-2 rounded-md font-semibold hover:bg-primary-dark transition-all shadow-sm text-sm"
          >
            <LogIn size={16} />
            Portal Login
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="container mx-auto px-6 py-24 text-center">
        <motion.h1 
          className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight text-text-dark leading-tight"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          Portal <span className="text-primary underline decoration-primary/20 decoration-8 underline-offset-4">Ujian Online</span> & <br />
          Sistem Absensi Terpadu
        </motion.h1>
        <motion.p 
          className="text-[17px] text-text-muted max-w-2xl mx-auto mb-10 leading-relaxed font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          Platform Computer Based Test (CBT) modern untuk memfasilitasi ujian sekolah 
          dan monitoring kehadiran siswa serta tenaga kependidikan SMK Prima Unggul.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Link 
            to="/login"
            className="inline-flex items-center gap-2 bg-primary text-white text-[15px] px-8 py-3.5 rounded-lg font-bold hover:bg-primary-dark transition-all transform hover:-translate-y-1 shadow-md shadow-primary/20"
          >
            Mulai Ujian Sekarang
          </Link>
        </motion.div>
      </section>

      {/* Jurusan Grid */}
      <section className="bg-white border-y border-border-subtle py-24">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-[28px] font-extrabold text-text-dark mb-4">Program Keahlian Kami</h2>
            <p className="text-text-muted font-medium">Mencetak generasi unggul dalam berbagai bidang teknologi dan bisnis.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jurusan.map((item, idx) => (
              <motion.div 
                key={item.name}
                className="stat-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="w-10 h-10 bg-primary/5 text-primary rounded-lg flex items-center justify-center font-extrabold text-[15px] mb-6 border border-primary/10">
                  {item.name}
                </div>
                <h3 className="text-[18px] font-bold text-text-dark mb-2">{item.name}</h3>
                <p className="text-[14px] text-text-muted leading-relaxed font-medium">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Clock size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Timer Realtime</h3>
              <p className="text-slate-500">Sistem ujian dilengkapi timer otomatis dan auto-submit untuk keadilan ujian.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Keamanan Terjamin</h3>
              <p className="text-slate-500">Integrasi Supabase Auth memastikan data ujian dan nilai terproteksi maksimal.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Users size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Monitoring Absensi</h3>
              <p className="text-slate-500">Fitur absensi digital untuk siswa dan guru guna memantau kedisiplinan sekolah.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-12">
        <div className="container mx-auto px-6 text-center text-slate-400">
          <p>© 2024 SMK Prima Unggul. Build with passion for education.</p>
        </div>
      </footer>
    </div>
  );
}
