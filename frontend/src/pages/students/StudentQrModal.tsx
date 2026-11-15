import React, { useState, useEffect } from 'react';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { Student } from '../../types';
import api from '../../services/api';
import { Download, Printer, Loader2 } from 'lucide-react';

interface StudentQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
}

export const StudentQrModal: React.FC<StudentQrModalProps> = ({
  isOpen,
  onClose,
  student,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (student && isOpen) {
      setIsLoading(true);
      setError(null);
      api
        .get(`/admin/students/${student.id}/qr`)
        .then((res) => {
          setQrDataUrl(res.data?.qr_code || null);
        })
        .catch((err) => {
          setError(err.response?.data?.message || 'Gagal memuat QR Code');
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setQrDataUrl(null);
    }
  }, [student, isOpen]);

  if (!student) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Kartu QR Presensi Siswa"
      description={student.full_name}
      maxWidth="sm"
    >
      <div className="text-center">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl inline-block mb-3">
          {isLoading ? (
            <div className="w-48 h-48 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" aria-hidden="true" />
            </div>
          ) : error ? (
            <div className="w-48 h-48 flex items-center justify-center text-xs text-rose-600 p-2">
              {error}
            </div>
          ) : qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR Presensi ${student.nis}`}
              className="w-48 h-48 mx-auto"
            />
          ) : null}
        </div>

        <p className="text-xs text-slate-500 font-mono mb-5">
          Payload QR: <strong className="text-slate-800">{student.nis}</strong>
        </p>

        <div className="flex gap-2">
          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download={`qr-${student.nis}.png`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unduh PNG</span>
            </a>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            icon={<Printer className="w-3.5 h-3.5" />}
          >
            Cetak
          </Button>
        </div>
      </div>
    </Modal>
  );
};
