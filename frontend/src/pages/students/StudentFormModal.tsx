import React, { useState, useEffect } from "react";
import { Modal } from "../../components/common/Modal";
import {
  FormField,
  inputClassName,
  selectClassName,
} from "../../components/common/FormField";
import { Button } from "../../components/common/Button";
import { Student, ClassItem } from "../../types";

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    nis: string;
    full_name: string;
    class_id: number;
  }) => Promise<void>;
  student?: Student | null;
  classes: ClassItem[];
  isLoading: boolean;
}

export const StudentFormModal: React.FC<StudentFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  student,
  classes,
  isLoading,
}) => {
  const [nis, setNis] = useState("");
  const [fullName, setFullName] = useState("");
  const [classId, setClassId] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (student) {
      setNis(student.nis);
      setFullName(student.full_name);
      setClassId(String(student.class_id));
    } else {
      setNis("");
      setFullName("");
      setClassId(classes[0] ? String(classes[0].id) : "");
    }
    setError(null);
  }, [student, classes, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nis.trim() || !fullName.trim() || !classId) {
      setError("Semua bidang wajib diisi");
      return;
    }

    try {
      setError(null);
      await onSubmit({
        nis: nis.trim(),
        full_name: fullName.trim(),
        class_id: Number(classId),
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menyimpan data siswa");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={student ? "Ubah Data Siswa" : "Tambah Siswa Baru"}
      description={
        student
          ? "Perbarui nomor induk, nama lengkap, atau kelas siswa"
          : "Token akses ortu 8-karakter akan digenerate otomatis"
      }
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
            {error}
          </div>
        )}

        <FormField
          label="Nomor Induk Siswa (NIS)"
          htmlFor="student-nis"
          required
        >
          <input
            id="student-nis"
            type="text"
            required
            value={nis}
            onChange={(e) => setNis(e.target.value)}
            placeholder="Contoh: 20261001"
            className={`${inputClassName} font-mono`}
          />
        </FormField>

        <FormField label="Nama Lengkap" htmlFor="student-name" required>
          <input
            id="student-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Contoh: Ahmad Dahlan"
            className={inputClassName}
          />
        </FormField>

        <FormField label="Kelas" htmlFor="student-class" required>
          <select
            id="student-class"
            required
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className={selectClassName}
          >
            <option value="">Pilih Kelas</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.class_name}
              </option>
            ))}
          </select>
        </FormField>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isLoading}
          >
            {student ? "Simpan Perubahan" : "Tambah Siswa"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
