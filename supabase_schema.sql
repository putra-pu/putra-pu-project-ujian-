-- SQL Schema for SMK Prima Unggul CBT Portal
-- Run this in your Supabase SQL Editor

-- 1. Users Table
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    role TEXT CHECK (role IN ('admin', 'guru', 'tk', 'siswa')) NOT NULL DEFAULT 'siswa',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- 2. Siswa Table
CREATE TABLE IF NOT EXISTS public.siswa (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nis TEXT UNIQUE NOT NULL,
    nama TEXT NOT NULL,
    kelas TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.siswa ENABLE ROW LEVEL SECURITY;

-- 3. Ujian Table
CREATE TABLE IF NOT EXISTS public.ujian (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    durasi INTEGER NOT NULL, -- in minutes
    tanggal DATE NOT NULL,
    created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.ujian ENABLE ROW LEVEL SECURITY;

-- 4. Soal Table
CREATE TABLE IF NOT EXISTS public.soal (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ujian_id UUID REFERENCES public.ujian(id) ON DELETE CASCADE,
    pertanyaan TEXT NOT NULL,
    opsi_a TEXT NOT NULL,
    opsi_b TEXT NOT NULL,
    opsi_c TEXT NOT NULL,
    opsi_d TEXT NOT NULL,
    jawaban_benar TEXT CHECK (jawaban_benar IN ('a', 'b', 'c', 'd')) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.soal ENABLE ROW LEVEL SECURITY;

-- 5. Jawaban Siswa Table
CREATE TABLE IF NOT EXISTS public.jawaban_siswa (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    siswa_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    soal_id UUID REFERENCES public.soal(id) ON DELETE CASCADE,
    jawaban TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.jawaban_siswa ENABLE ROW LEVEL SECURITY;

-- 6. Nilai Table
CREATE TABLE IF NOT EXISTS public.nilai (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    siswa_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    ujian_id UUID REFERENCES public.ujian(id) ON DELETE CASCADE,
    skor NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.nilai ENABLE ROW LEVEL SECURITY;

-- 7. Absensi Karyawan Table
CREATE TABLE IF NOT EXISTS public.absensi_karyawan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    tanggal DATE DEFAULT CURRENT_DATE NOT NULL,
    status TEXT CHECK (status IN ('hadir', 'izin', 'sakit', 'alfa')) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.absensi_karyawan ENABLE ROW LEVEL SECURITY;

-- 8. Absensi Siswa Table
CREATE TABLE IF NOT EXISTS public.absensi_siswa (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    siswa_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    tanggal DATE DEFAULT CURRENT_DATE NOT NULL,
    status TEXT CHECK (status IN ('hadir', 'izin', 'sakit', 'alfa')) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.absensi_siswa ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES (Simple examples - grant all for development, refine for production)
CREATE POLICY "Public profiles are viewable by everyone." ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile." ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Allow all for authenticated users on siswa" ON public.siswa FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users on ujian" ON public.ujian FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users on soal" ON public.soal FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users on jawaban_siswa" ON public.jawaban_siswa FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users on nilai" ON public.nilai FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users on absensi_karyawan" ON public.absensi_karyawan FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated users on absensi_siswa" ON public.absensi_siswa FOR ALL USING (auth.role() = 'authenticated');
