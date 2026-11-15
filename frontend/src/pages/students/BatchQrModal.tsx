import React, { useState, useEffect } from "react";
import { Modal } from "../../components/common/Modal";
import { Button } from "../../components/common/Button";
import { ClassItem } from "../../types";
import api from "../../services/api";
import { Printer, Loader2 } from "lucide-react";
import { selectClassName } from "../../components/common/FormField";

interface BatchQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  classes: ClassItem[];
  defaultClassId?: string;
}

export const BatchQrModal: React.FC<BatchQrModalProps> = ({
  isOpen,
  onClose,
  classes,
  defaultClassId,
}) => {
  const [selectedClassId, setSelectedClassId] = useState(defaultClassId || "");
  const [studentsWithQr, setStudentsWithQr] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const initialId =
        defaultClassId || (classes[0] ? String(classes[0].id) : "");
      setSelectedClassId(initialId);
      if (initialId) {
        loadBatchQr(initialId);
      }
    } else {
      setStudentsWithQr([]);
    }
  }, [isOpen, defaultClassId, classes]);

  const loadBatchQr = async (classId: string) => {
    if (!classId) {
      setStudentsWithQr([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.get(`/admin/students/batch-qr/${classId}`);
      setStudentsWithQr(res.data?.students || []);
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal memuat batch QR");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newId = e.target.value;
    setSelectedClassId(newId);
    loadBatchQr(newId);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cetak Batch QR Kartu per Kelas"
      description="Cetak seluruh kartu presensi siswa dalam satu semua kelas secara serentak"
      maxWidth="4xl"
    >
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="w-64">
            <select
              value={selectedClassId}
              onChange={handleClassChange}
              className={selectClassName}
            >
              <option value="">Pilih Kelas</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.class_name}
                </option>
              ))}
            </select>
          </div>

          {studentsWithQr.length > 0 && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => window.print()}
              icon={<Printer className="w-3.5 h-3.5" />}
            >
              Cetak {studentsWithQr.length} Kartu Siswa
            </Button>
          )}
        </div>

        {/* Content */}
        <div className="max-h-[60vh] overflow-y-auto pr-1">
          {isLoading ? (
            <div className="p-12 text-center">
              <Loader2
                className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2"
                aria-hidden="true"
              />
              <p className="text-xs text-slate-500 font-medium">
                Menghasilkan kode QR seluruh siswa...
              </p>
            </div>
          ) : studentsWithQr.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              Pilih rombel untuk menampilkan kartu presensi.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-1">
              {studentsWithQr.map((s) => (
                <div
                  key={s.id}
                  className="border border-slate-200 rounded-lg p-3 bg-white text-center shadow-2xs"
                >
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {s.full_name}
                  </p>
                  <p className="text-[10px] font-mono text-slate-500 mb-1">
                    {s.nis}
                  </p>
                  <img
                    src={s.qr_code}
                    alt={`QR ${s.nis}`}
                    className="w-28 h-28 mx-auto"
                  />
                  <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">
                    SiPres Gerbang
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
