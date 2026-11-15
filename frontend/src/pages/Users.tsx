import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { User } from '../types';
import { Users as UsersIcon, Plus, Edit2, Trash2, Shield, GraduationCap, HeartHandshake } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { FormField, inputClassName, selectClassName } from '../components/common/FormField';
import { TableLoading, TableError, TableEmpty } from '../components/common/TableState';

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'teacher'>('teacher');
  const [isHomeroom, setIsHomeroom] = useState(false);
  const [isBk, setIsBk] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete State
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/admin/users');
      setUsers(res.data?.users || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memuat data pengguna.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenForm = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setUsername(user.username);
      setPassword(''); // Password kosong jika tidak ingin ganti
      setRole(user.role);
      setIsHomeroom(Boolean(user.is_homeroom));
      setIsBk(Boolean(user.is_bk));
    } else {
      setEditingUser(null);
      setUsername('');
      setPassword('');
      setRole('teacher');
      setIsHomeroom(false);
      setIsBk(false);
    }
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setFormError('Username wajib diisi');
      return;
    }
    if (!editingUser && !password) {
      setFormError('Kata sandi wajib diisi untuk pengguna baru');
      return;
    }

    try {
      setFormSubmitting(true);
      setFormError(null);

      const payload: any = {
        username: username.trim(),
        role,
        is_homeroom: isHomeroom,
        is_bk: isBk,
      };

      if (password) {
        payload.password = password;
      }

      if (editingUser) {
        await api.put(`/admin/users/${editingUser.id}`, payload);
      } else {
        await api.post('/admin/users', payload);
      }

      setIsFormOpen(false);
      await fetchData();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan data akun');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    try {
      setDeleteLoading(true);
      await api.delete(`/admin/users/${deletingUser.id}`);
      setDeletingUser(null);
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menghapus pengguna');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Guru dan Akun Pengguna</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola hak akses administrator, guru wali kelas, dan guru bimbingan konseling (BK)
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => handleOpenForm()}
          icon={<Plus className="w-4 h-4" />}
        >
          Tambah Pengguna
        </Button>
      </div>

      {/* Table & States */}
      {loading ? (
        <TableLoading message="Memuat daftar pengguna..." />
      ) : error ? (
        <TableError message={error} onRetry={fetchData} />
      ) : users.length === 0 ? (
        <TableEmpty
          icon={<UsersIcon className="w-12 h-12" />}
          title="Belum Ada Pengguna"
          description="Daftar akun pengguna belum tersedia."
          actionLabel="Tambah Pengguna Pertama"
          onAction={() => handleOpenForm()}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Username</th>
                  <th className="px-5 py-3.5">Peran (Role)</th>
                  <th className="px-5 py-3.5">Penugasan Khusus</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900 font-mono text-xs">
                      {u.username}
                    </td>
                    <td className="px-5 py-3.5">
                      {u.role === 'admin' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-800">
                          <Shield className="w-3 h-3" />
                          Administrator
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                          Guru
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {u.is_homeroom && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                            <GraduationCap className="w-3 h-3" />
                            Wali Kelas
                          </span>
                        )}
                        {u.is_bk && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-purple-50 text-purple-800 border border-purple-200/60">
                            <HeartHandshake className="w-3 h-3" />
                            Guru BK
                          </span>
                        )}
                        {!u.is_homeroom && !u.is_bk && u.role === 'teacher' && (
                          <span className="text-xs text-slate-400">Guru Mapel</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenForm(u)}
                          title="Ubah Pengguna"
                          icon={<Edit2 className="w-4 h-4 text-amber-600" />}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingUser(u)}
                          title="Hapus Pengguna"
                          icon={<Trash2 className="w-4 h-4 text-rose-600" />}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-500">
            Total {users.length} akun pengguna terdaftar
          </div>
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingUser ? 'Ubah Akun Pengguna' : 'Tambah Pengguna Baru'}
        description="Atur username, kata sandi, peran, serta penugasan wali kelas / guru BK"
        maxWidth="md"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
              {formError}
            </div>
          )}

          <FormField label="Username" htmlFor="user-username" required>
            <input
              id="user-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Contoh: guru_ahmad"
              className={inputClassName}
            />
          </FormField>

          <FormField
            label="Kata Sandi"
            htmlFor="user-password"
            hint={editingUser ? 'Kosongkan jika tidak ingin mengubah' : undefined}
            required={!editingUser}
          >
            <input
              id="user-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={editingUser ? 'Masukkan kata sandi baru' : 'Masukkan kata sandi'}
              className={inputClassName}
            />
          </FormField>

          <FormField label="Peran (Role)" htmlFor="user-role" required>
            <select
              id="user-role"
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className={selectClassName}
            >
              <option value="teacher">Guru</option>
              <option value="admin">Administrator</option>
            </select>
          </FormField>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Penugasan Tambahan
            </span>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isHomeroom}
                onChange={(e) => setIsHomeroom(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span>Tugaskan sebagai Wali Kelas (dapat mengelola absensi kelas)</span>
            </label>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isBk}
                onChange={(e) => setIsBk(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span>Tugaskan sebagai Guru BK (dapat melihat dan mengunduh rekap absensi)</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsFormOpen(false)}
              disabled={formSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={formSubmitting}>
              {editingUser ? 'Simpan Perubahan' : 'Tambah Pengguna'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleDelete}
        title="Hapus Pengguna"
        message={
          <>
            Apakah Anda yakin ingin menghapus akun pengguna{' '}
            <strong className="text-slate-800">{deletingUser?.username}</strong>?
          </>
        }
        confirmLabel="Ya, Hapus Pengguna"
        isLoading={deleteLoading}
      />
    </div>
  );
};
