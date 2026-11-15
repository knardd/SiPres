import React, { useEffect, useState, useMemo } from "react";
import api from "../../services/api";
import { Student, ClassItem } from "../../types";
import {
  GraduationCap,
  Plus,
  Search,
  Printer,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  Edit2,
  QrCode,
} from "lucide-react";

import { Button } from "../../components/common/Button";
import { ConfirmModal } from "../../components/common/ConfirmModal";
import {
  TableLoading,
  TableError,
  TableEmpty,
} from "../../components/common/TableState";
import { StudentFormModal } from "./StudentFormModal";
import { StudentQrModal } from "./StudentQrModal";
import { BatchQrModal } from "./BatchQrModal";
import { ImportExcelModal } from "./ImportExcelModal";

export const Students: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClassFilter, setSelectedClassFilter] = useState("");

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [qrStudent, setQrStudent] = useState<Student | null>(null);
  const [isBatchQrOpen, setIsBatchQrOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [studentsRes, classesRes] = await Promise.all([
        api.get("/admin/students"),
        api.get("/admin/classes"),
      ]);
      setStudents(studentsRes.data?.students || []);
      setClasses(classesRes.data?.classes || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal memuat data siswa.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        s.nis.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.full_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchClass = selectedClassFilter
        ? String(s.class_id) === selectedClassFilter
        : true;
      return matchSearch && matchClass;
    });
  }, [students, searchQuery, selectedClassFilter]);

  // Form Submit (Add / Edit)
  const handleFormSubmit = async (payload: {
    nis: string;
    full_name: string;
    class_id: number;
  }) => {
    setFormLoading(true);
    try {
      if (editingStudent) {
        await api.put(`/admin/students/${editingStudent.id}`, payload);
      } else {
        await api.post("/admin/students", payload);
      }
      await fetchData();
    } finally {
      setFormLoading(false);
    }
  };

  // Delete Action
  const handleDelete = async () => {
    if (!deletingStudent) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/admin/students/${deletingStudent.id}`);
      setDeletingStudent(null);
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal menghapus siswa");
    } finally {
      setDeleteLoading(false);
    }
  };

  // Regenerate Token Action
  const handleRegenerateToken = async (student: Student) => {
    if (!confirm(`Buat token baru untuk orang tua ${student.full_name}?`))
      return;
    try {
      const res = await api.post(
        `/admin/students/${student.id}/generate-token`,
      );
      alert(
        `Token orang tua berhasil diperbarui: ${res.data?.parent_access_token}`,
      );
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal menghasilkan token");
    }
  };

  // Excel Export
  const handleExportExcel = () => {
    const url = selectedClassFilter
      ? `/api/v1/admin/students/excel/export?class_id=${selectedClassFilter}`
      : "/api/v1/admin/students/excel/export";
    window.open(url, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Data Siswa
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola master siswa, cetak kartu QR, dan pembagian token akses orang
            tua
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsBatchQrOpen(true)}
            icon={<Printer className="w-4 h-4 text-slate-500" />}
          >
            Cetak Batch QR
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsImportOpen(true)}
            icon={<Upload className="w-4 h-4 text-emerald-600" />}
          >
            Import Excel
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportExcel}
            icon={<Download className="w-4 h-4 text-blue-600" />}
          >
            Export Excel
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingStudent(null);
              setIsFormOpen(true);
            }}
            icon={<Plus className="w-4 h-4" />}
          >
            Tambah Siswa
          </Button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" aria-hidden="true" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan NIS atau nama siswa..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
          />
        </div>

        <div className="sm:w-60">
          <select
            value={selectedClassFilter}
            onChange={(e) => setSelectedClassFilter(e.target.value)}
            className="w-full py-2 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors cursor-pointer"
          >
            <option value="">Semua Kelas</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.class_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table & States */}
      {loading ? (
        <TableLoading message="Memuat daftar siswa..." />
      ) : error ? (
        <TableError message={error} onRetry={fetchData} />
      ) : filteredStudents.length === 0 ? (
        <TableEmpty
          icon={<GraduationCap className="w-12 h-12" />}
          title="Belum Ada Siswa"
          description={
            searchQuery || selectedClassFilter
              ? "Tidak ada data siswa yang cocok dengan filter pencarian Anda."
              : "Belum ada siswa terdaftar. Tambahkan siswa pertama sekarang."
          }
          actionLabel={
            !searchQuery && !selectedClassFilter
              ? "Tambah Siswa Pertama"
              : undefined
          }
          onAction={() => {
            setEditingStudent(null);
            setIsFormOpen(true);
          }}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">NIS</th>
                  <th className="px-5 py-3.5">Nama Lengkap</th>
                  <th className="px-5 py-3.5">Kelas</th>
                  <th className="px-5 py-3.5">Token Ortu</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900 font-mono text-xs">
                      {s.nis}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {s.full_name}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800">
                        {s.class?.class_name || "Tanpa Kelas"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 font-mono text-xs">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-semibold border border-blue-200/60">
                          {s.parent_access_token || "-"}
                        </span>
                        <button
                          onClick={() => handleRegenerateToken(s)}
                          title="Generate Token Baru"
                          type="button"
                          className="p-1 text-slate-400 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <RefreshCw
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setQrStudent(s)}
                          title="Lihat QR"
                          icon={<QrCode className="w-4 h-4 text-slate-600" />}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingStudent(s);
                            setIsFormOpen(true);
                          }}
                          title="Ubah Siswa"
                          icon={<Edit2 className="w-4 h-4 text-amber-600" />}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingStudent(s)}
                          title="Hapus Siswa"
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
            Menampilkan {filteredStudents.length} dari total {students.length}{" "}
            siswa
          </div>
        </div>
      )}

      {/* Modals */}
      <StudentFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        student={editingStudent}
        classes={classes}
        isLoading={formLoading}
      />

      <StudentQrModal
        isOpen={!!qrStudent}
        onClose={() => setQrStudent(null)}
        student={qrStudent}
      />

      <BatchQrModal
        isOpen={isBatchQrOpen}
        onClose={() => setIsBatchQrOpen(false)}
        classes={classes}
        defaultClassId={selectedClassFilter}
      />

      <ImportExcelModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onSuccess={fetchData}
      />

      <ConfirmModal
        isOpen={!!deletingStudent}
        onClose={() => setDeletingStudent(null)}
        onConfirm={handleDelete}
        title="Hapus Data Siswa"
        message={
          <>
            Apakah Anda yakin ingin menghapus data siswa{" "}
            <strong className="text-slate-800">
              {deletingStudent?.full_name}
            </strong>{" "}
            (NIS: {deletingStudent?.nis})? Log presensi siswa ini akan ikut
            terhapus.
          </>
        }
        confirmLabel="Ya, Hapus Siswa"
        isLoading={deleteLoading}
      />
    </div>
  );
};
