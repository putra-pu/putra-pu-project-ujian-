import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Search, Shield, UserX, UserCheck } from 'lucide-react';

export default function UserManager() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      const { data, error } = await supabase.from('users').select('*').order('name');
      if (error) throw error;
      setUsers(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(id: string, newRole: string) {
    try {
      await supabase.from('users').update({ role: newRole }).eq('id', id);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus user ini? Ini akan mematikan akses mereka di dashboard.')) return;
    try {
      // Hard delete from users table
      const { error } = await supabase.from('users').delete().eq('id', id);
      if (error) throw error;
      
      // Note: In Supabase, hard deleting from auth.users requires service_role key or edge functions.
      // For this app, we just delete them from the app's user profile table.
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  }

  const filtered = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
        <div className="relative max-w-md mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Cari user..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border-none px-12 py-3 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-slate-400 text-xs font-bold uppercase tracking-widest border-b border-slate-50">
              <th className="px-8 py-5">Nama User</th>
              <th className="px-8 py-5">Role</th>
              <th className="px-8 py-5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map(u => (
              <tr key={u.id}>
                <td className="px-8 py-5 font-bold text-slate-800">{u.name}</td>
                <td className="px-8 py-5">
                  <select 
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    className="bg-slate-50 border-none px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                  >
                    <option value="admin">ADMIN</option>
                    <option value="guru">GURU</option>
                    <option value="tk">STAFF</option>
                    <option value="siswa">SISWA</option>
                  </select>
                </td>
                <td className="px-8 py-5 text-right">
                  <button 
                    onClick={() => handleDelete(u.id)}
                    className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <UserX size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
