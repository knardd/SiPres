import React, { useState } from 'react';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { FormField } from '../../components/common/FormField';
import api from '../../services/api';
import { Download, CheckCircle2, AlertCircle } from 'lucide-react';

interface ImportExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ImportExcelModal: React.FC<ImportExcelModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<any | null>(null);

  const handleDownloadTemplate = () => {
    window.open('/api/v1/admin/students/excel/template', '_blank');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Pilih berkas Excel (.xlsx) terlebih dahulu');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setSummary(null);

      const formData = new FormData();
      formData.append('file', file);

      const res = await api.post('/admin/students/excel/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSummary(res.data?.summary);
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memproses berkas Excel');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setError(null);
    setSummary(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Import Data Siswa Massal"
      description="Unggah berkas spreadsheet .xlsx untuk memasukkan siswa baru atau memperbarui rombel"
      maxWidth="lg"
    >
      <div className="space-y-4">
        {/* Template prompt */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between text-xs text-blue-900">
          <span>Gunakan format kolom yang sesuai standar</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadTemplate}
            icon={<Download className="w-3.5 h-3.5" />}
          >
            Unduh Template
          </Button>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {summary && (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{summary.total_berhasil} Data Berhasil Diproses</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-slate-600">
              <div>Data Siswa Baru: <strong className="text-slate-900">{summary.data_baru}</strong></div>
              <div>Data Diperbarui: <strong className="text-slate-900">{summary.data_diperbarui}</strong></div>
            </div>
            {summary.gagal > 0 && (
              <div className="pt-2 border-t border-slate-200 text-rose-600">
                <p className="font-semibold">{summary.gagal} Baris Gagal:</p>
                <ul className="list-disc pl-4 mt-1 space-y-0.5 text-[11px]">
                  {summary.errors.slice(0, 5).map((err: any, i: number) => (
                    <li key={i}>Baris {err.row}: {err.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Pilih Berkas Excel (.xlsx)" required>
            <input
              type="file"
              accept=".xlsx"
              required
              onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
          </FormField>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Tutup
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isLoading}
              disabled={!file}
            >
              Mulai Import
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};
