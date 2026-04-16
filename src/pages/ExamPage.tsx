import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Clock, Send, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Question {
  id: string;
  pertanyaan: string;
  opsi_a: string;
  opsi_b: string;
  opsi_c: string;
  opsi_d: string;
  jawaban_benar: string;
}

interface Exam {
  id: string;
  title: string;
  durasi: number;
}

export default function ExamPage({ session }: { session: Session }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  useEffect(() => {
    async function loadExam() {
      try {
        const { data: examData, error: examError } = await supabase
          .from('ujian')
          .select('*')
          .eq('id', id)
          .single();

        if (examError) throw examError;
        setExam(examData);
        setTimeLeft(examData.durasi * 60);

        const { data: questionsData, error: qError } = await supabase
          .from('soal')
          .select('*')
          .eq('ujian_id', id);

        if (qError) throw qError;
        setQuestions(questionsData);
      } catch (err) {
        console.error('Error loading exam:', err);
        navigate('/app');
      } finally {
        setLoading(false);
      }
    }

    loadExam();
  }, [id, navigate]);

  useEffect(() => {
    if (timeLeft <= 0 && !loading) {
      handleFinalSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, loading]);

  const handleAnswer = (option: string) => {
    setAnswers({ ...answers, [questions[currentIndex].id]: option });
  };

  const handleFinalSubmit = async () => {
    setSubmitting(true);
    try {
      // 1. Calculate Score
      let correctCount = 0;
      questions.forEach((q) => {
        if (answers[q.id] === q.jawaban_benar) {
          correctCount++;
        }
      });

      const score = questions.length > 0 ? (correctCount / questions.length) * 100 : 0;

      // 2. Save Answers
      const answersToInsert = Object.entries(answers).map(([soalId, jawaban]) => ({
        siswa_id: session.user.id,
        soal_id: soalId,
        jawaban,
      }));

      if (answersToInsert.length > 0) {
        await supabase.from('jawaban_siswa').insert(answersToInsert);
      }

      // 3. Save Score
      await supabase.from('nilai').insert({
        siswa_id: session.user.id,
        ujian_id: id,
        skor: score,
      });

      navigate('/app/my-results');
    } catch (err) {
      console.error('Error submitting exam:', err);
      alert('Terjadi kesalahan saat menyimpan jawaban.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );

  if (!exam || questions.length === 0) return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6 text-center">
      <div>
        <AlertTriangle size={48} className="text-yellow-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Ujian Tidak Tersedia</h1>
        <p className="text-slate-500 mb-6">Ujian ini tidak memiliki soal atau belum aktif.</p>
        <button onClick={() => navigate('/app')} className="bg-primary text-white px-6 py-2 rounded-xl">Kembali</button>
      </div>
    </div>
  );

  const currentQuestion = questions[currentIndex];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div>
          <h1 className="text-lg font-bold text-slate-800">{exam.title}</h1>
          <p className="text-sm text-slate-400">SMK Prima Unggul CBT Portal</p>
        </div>
        
        <div className={cn(
          "flex items-center gap-3 px-5 py-2 rounded-2xl font-mono text-xl font-bold transition-colors",
          timeLeft < 300 ? "bg-red-50 text-red-600 border border-red-100" : "bg-slate-50 text-slate-600"
        )}>
          <Clock size={24} />
          {formatTime(timeLeft)}
        </div>

        <button 
          onClick={() => setConfirmSubmit(true)}
          className="bg-primary text-white px-6 py-2.5 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary-dark transition-all shadow-lg shadow-primary/20"
        >
          <Send size={18} />
          Selesai
        </button>
      </header>

      <div className="flex-1 container mx-auto px-6 py-12 flex flex-col lg:flex-row gap-8 max-w-7xl">
        {/* Main Panel */}
        <div className="flex-1 space-y-8">
          <motion.div 
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100"
          >
            <div className="flex items-center gap-4 mb-8">
              <span className="bg-slate-100 text-slate-500 px-4 py-1 rounded-full text-sm font-bold">
                Soal Ke-{currentIndex + 1} Sisa {questions.length - currentIndex - 1}
              </span>
            </div>

            <h2 className="text-xl md:text-2xl font-medium leading-relaxed mb-10 text-slate-800">
              {currentQuestion.pertanyaan}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['a', 'b', 'c', 'd'].map((letter) => {
                const optionKey = `opsi_${letter}` as keyof Question;
                const isSelected = answers[currentQuestion.id] === letter;
                return (
                  <button
                    key={letter}
                    onClick={() => handleAnswer(letter)}
                    className={cn(
                      "group flex items-center gap-4 p-6 rounded-3xl border-2 transition-all text-left",
                      isSelected 
                        ? "bg-primary/5 border-primary shadow-lg shadow-primary/10" 
                        : "bg-white border-slate-100 hover:border-slate-300"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg shrink-0",
                      isSelected ? "bg-primary text-white" : "bg-slate-100 text-slate-400 group-hover:bg-slate-200"
                    )}>
                      {letter.toUpperCase()}
                    </div>
                    <span className={cn(
                      "font-medium",
                      isSelected ? "text-primary-dark" : "text-slate-600"
                    )}>
                      {currentQuestion[optionKey] as string}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          <div className="flex items-center justify-between px-2">
            <button
              onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-100 disabled:opacity-30 transition-all"
            >
              <ChevronLeft size={20} />
              Sebelumnya
            </button>
            <button
              onClick={() => setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1))}
              disabled={currentIndex === questions.length - 1}
              className="bg-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:shadow-md border border-slate-100 disabled:opacity-30 transition-all"
            >
              Selanjutnya
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Navigation Sidebar */}
        <aside className="w-full lg:w-80">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-28">
            <h3 className="font-bold mb-6 text-slate-800 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-primary rounded-full"></span>
              Navigasi Soal
            </h3>
            <div className="grid grid-cols-5 gap-3">
              {questions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-all border-2",
                    currentIndex === idx ? "border-primary bg-primary/5 text-primary" :
                    answers[q.id] ? "border-slate-800 bg-slate-800 text-white" : "border-slate-100 bg-slate-50 text-slate-400"
                  )}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md p-10 rounded-[2.5rem] shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <Send size={40} />
              </div>
              <h2 className="text-2xl font-bold mb-2">Selesaikan Ujian?</h2>
              <p className="text-slate-500 mb-8 leading-relaxed">
                Anda telah menjawab {Object.keys(answers).length} dari {questions.length} soal. 
                Jawaban tidak dapat diubah setelah Anda mengirim.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleFinalSubmit}
                  disabled={submitting}
                  className="bg-primary text-white py-4 rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/30 flex items-center justify-center gap-2"
                >
                  {submitting ? 'Menyimpan...' : 'Ya, Kirim Sekarang'}
                </button>
                <button 
                   onClick={() => setConfirmSubmit(false)}
                   className="py-4 text-slate-400 font-bold hover:text-slate-600"
                >
                  Belum, Periksa Lagi
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Utility function duplicated here for brevity in this single file, or import from lib
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
