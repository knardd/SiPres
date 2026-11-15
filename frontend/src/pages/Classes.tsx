import React, { useEffect, useState } from "react";
import api from "../services/api";
import { ClassItem, User } from "../types";
import { School, Plus, Edit2, Trash2 } from "lucide-react";
import { Button } from "../components/common/Button";
import { Modal } from "../components/common/Modal";
import { ConfirmModal } from "../components/common/ConfirmModal";
import {
  FormField,
  inputClassName,
  selectClassName,
} from "../components/common/FormField";
import {
  TableLoading,
  TableError,
  TableEmpty,
} from "../components/common/TableState";

export const Classes: React.FC = () => {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [className, setClassName] = useState("");
  const [homeroomTeacherId, setHomeroomTeacherId] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete Modal
  const [deletingClass, setDeletingClass] = useState<ClassItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [classesRes, usersRes] = await Promise.all([
        api.get("/admin/classes"),
        api.get("/admin/users"),
      ]);
      setClasses(classesRes.data?.classes || []);
      // Filter pengguna yang bertugas sebagai guru atau memiliki flag wali kelas
      const allUsers = usersRes.data?.users || [];
      setTeachers(
        allUsers.filter((u: User) => u.role === "teacher" || u.is_homeroom),
      );
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Gagal memuat data rombongan belajar.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenForm = (kelas?: ClassItem) => {
    if (kelas) {
      setEditingClass(kelas);
      setClassName(kelas.class_name);
      setHomeroomTeacherId(
        kelas.homeroom_teacher_id ? String(kelas.homeroom_teacher_id) : "",
      );
    } else {
      setEditingClass(null);
      setClassName("");
      setHomeroomTeacherId("");
    }
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim()) {
      setFormError("Nama kelas wajib diisi");
      return;
    }

    try {
      setFormSubmitting(true);
      setFormError(null);

      const payload = {
        class_name: className.trim(),
        homeroom_teacher_id: homeroomTeacherId
          ? Number(homeroomTeacherId)
          : null,
      };

      if (editingClass) {
        await api.put(`/admin/classes/${editingClass.id}`, payload);
      } else {
        await api.post("/admin/classes", payload);
      }

      setIsFormOpen(false);
      await fetchData();
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Gagal menyimpan data kelas");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingClass) return;
    try {
      setDeleteLoading(true);
      await api.delete(`/admin/classes/${deletingClass.id}`);
      setDeletingClass(null);
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal menghapus rombongan belajar");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Kelas
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola pembagian kelas dan penetapan wali kelas yang mengampu
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => handleOpenForm()}
          icon={<Plus className="w-4 h-4" />}
        >
          Tambah Kelas
        </Button>
      </div>

      {/* Table & States */}
      {loading ? (
        <TableLoading message="Memuat daftar rombongan belajar..." />
      ) : error ? (
        <TableError message={error} onRetry={fetchData} />
      ) : classes.length === 0 ? (
        <TableEmpty
          icon={<School className="w-12 h-12" />}
          title="Belum Ada Rombongan Belajar"
          description="Daftar kelas belum tersedia. Tambahkan kelas pertama untuk menampung data siswa."
          actionLabel="Tambah Kelas Pertama"
          onAction={() => handleOpenForm()}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Nama Kelas</th>
                  <th className="px-5 py-3.5">Wali Kelas Terdaftar</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classes.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {c.class_name}
                    </td>
                    <td className="px-5 py-3.5">
                      {c.homeroom_teacher ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                          {c.homeroom_teacher.username}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 italic">
                          Belum ditentukan
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenForm(c)}
                          title="Ubah Kelas"
                          icon={<Edit2 className="w-4 h-4 text-amber-600" />}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingClass(c)}
                          title="Hapus Kelas"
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
            Total {classes.length} rombongan belajar terdaftar
          </div>
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={
          editingClass ? "Ubah Rombongan Belajar" : "Tambah Rombongan Belajar"
        }
        description="Tetapkan nama rombel dan guru wali kelas"
        maxWidth="md"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
              {formError}
            </div>
          )}

          <FormField label="Kelas" htmlFor="class-name" required>
            <input
              id="class-name"
              type="text"
              required
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Contoh: X IPA 1"
              className={inputClassName}
            />
          </FormField>

          <FormField label="Wali Kelas Pengampu" htmlFor="homeroom-teacher">
            <select
              id="homeroom-teacher"
              value={homeroomTeacherId}
              onChange={(e) => setHomeroomTeacherId(e.target.value)}
              className={selectClassName}
            >
              <option value="">Belum Ditentukan (Kosongkan)</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.username} {t.is_homeroom ? "(Wali Kelas)" : ""}
                </option>
              ))}
            </select>
          </FormField>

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
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={formSubmitting}
            >
              {editingClass ? "Simpan Perubahan" : "Tambah Kelas"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!deletingClass}
        onClose={() => setDeletingClass(null)}
        onConfirm={handleDelete}
        title="Hapus Rombongan Belajar"
        message={
          <>
            Apakah Anda yakin ingin menghapus kelas{" "}
            <strong className="text-slate-800">
              {deletingClass?.class_name}
            </strong>
            ? Pastikan tidak ada siswa yang masih terdaftar di kelas ini.
          </>
        }
        confirmLabel="Ya, Hapus Kelas"
        isLoading={deleteLoading}
      />
    </div>
  );
};
