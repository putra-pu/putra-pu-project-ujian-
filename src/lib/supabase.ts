import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          name: string
          role: 'admin' | 'guru' | 'tk' | 'siswa'
          created_at: string
        }
        Insert: {
          id: string
          name: string
          role: 'admin' | 'guru' | 'tk' | 'siswa'
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          role?: 'admin' | 'guru' | 'tk' | 'siswa'
          created_at?: string
        }
      }
      siswa: {
        Row: {
          id: string
          nis: string
          nama: string
          kelas: string
          created_at: string
        }
        Insert: {
          id: string
          nis: string
          nama: string
          kelas: string
          created_at?: string
        }
        Update: {
          id?: string
          nis?: string
          nama?: string
          kelas?: string
          created_at?: string
        }
      }
      ujian: {
        Row: {
          id: string
          title: string
          durasi: number
          tanggal: string
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          durasi: number
          tanggal: string
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          durasi?: number
          tanggal?: string
          created_by?: string
          created_at?: string
        }
      }
      soal: {
        Row: {
          id: string
          ujian_id: string
          pertanyaan: string
          opsi_a: string
          opsi_b: string
          opsi_c: string
          opsi_d: string
          jawaban_benar: string
          created_at: string
        }
        Insert: {
          id?: string
          ujian_id: string
          pertanyaan: string
          opsi_a: string
          opsi_b: string
          opsi_c: string
          opsi_d: string
          jawaban_benar: string
          created_at?: string
        }
        Update: {
          id?: string
          ujian_id?: string
          pertanyaan?: string
          opsi_a?: string
          opsi_b?: string
          opsi_c?: string
          opsi_d?: string
          jawaban_benar?: string
          created_at?: string
        }
      }
      jawaban_siswa: {
        Row: {
          id: string
          siswa_id: string
          soal_id: string
          jawaban: string
          created_at: string
        }
        Insert: {
          id?: string
          siswa_id: string
          soal_id: string
          jawaban: string
          created_at?: string
        }
        Update: {
          id?: string
          siswa_id?: string
          soal_id?: string
          jawaban?: string
          created_at?: string
        }
      }
      nilai: {
        Row: {
          id: string
          siswa_id: string
          ujian_id: string
          skor: number
          created_at: string
        }
        Insert: {
          id?: string
          siswa_id: string
          ujian_id: string
          skor: number
          created_at?: string
        }
        Update: {
          id?: string
          siswa_id?: string
          ujian_id?: string
          skor?: number
          created_at?: string
        }
      }
      absensi_karyawan: {
        Row: {
          id: string
          user_id: string
          tanggal: string
          status: 'hadir' | 'izin' | 'sakit' | 'alfa'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tanggal: string
          status: 'hadir' | 'izin' | 'sakit' | 'alfa'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          tanggal?: string
          status?: 'hadir' | 'izin' | 'sakit' | 'alfa'
          created_at?: string
        }
      }
      absensi_siswa: {
        Row: {
          id: string
          siswa_id: string
          tanggal: string
          status: 'hadir' | 'izin' | 'sakit' | 'alfa'
          created_at: string
        }
        Insert: {
          id?: string
          siswa_id: string
          tanggal: string
          status: 'hadir' | 'izin' | 'sakit' | 'alfa'
          created_at?: string
        }
        Update: {
          id?: string
          siswa_id?: string
          tanggal?: string
          status?: 'hadir' | 'izin' | 'sakit' | 'alfa'
          created_at?: string
        }
      }
    }
  }
}
