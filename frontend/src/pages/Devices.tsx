import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Device } from '../types';
import { Tablet, Plus, Edit2, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { FormField, inputClassName } from '../components/common/FormField';
import { TableLoading, TableError, TableEmpty } from '../components/common/TableState';

export const Devices: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [deviceName, setDeviceName] = useState('');
  const [androidId, setAndroidId] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Toggle Loading ID
  const [toggleLoadingId, setToggleLoadingId] = useState<number | null>(null);

  // Delete State
  const [deletingDevice, setDeletingDevice] = useState<Device | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/admin/devices');
      setDevices(res.data?.devices || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memuat daftar perangkat tablet.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenForm = (device?: Device) => {
    if (device) {
      setEditingDevice(device);
      setDeviceName(device.device_name);
      setAndroidId(device.android_id);
    } else {
      setEditingDevice(null);
      setDeviceName('');
      setAndroidId('');
    }
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceName.trim() || !androidId.trim()) {
      setFormError('Nama perangkat dan Android ID wajib diisi');
      return;
    }

    try {
      setFormSubmitting(true);
      setFormError(null);

      const payload = {
        device_name: deviceName.trim(),
        android_id: androidId.trim(),
      };

      if (editingDevice) {
        await api.put(`/admin/devices/${editingDevice.id}`, payload);
      } else {
        await api.post('/admin/devices', payload);
      }

      setIsFormOpen(false);
      await fetchData();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan perangkat');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleToggleActive = async (device: Device) => {
    try {
      setToggleLoadingId(device.id);
      await api.patch(`/admin/devices/${device.id}/toggle`);
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal mengubah status perangkat');
    } finally {
      setToggleLoadingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deletingDevice) return;
    try {
      setDeleteLoading(true);
      await api.delete(`/admin/devices/${deletingDevice.id}`);
      setDeletingDevice(null);
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menghapus perangkat');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Tablet Gerbang (Device Binding)</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Daftarkan hardware Android ID tablet agar berwenang mencatat presensi scan gerbang
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => handleOpenForm()}
          icon={<Plus className="w-4 h-4" />}
        >
          Daftarkan Tablet
        </Button>
      </div>

      {/* Table & States */}
      {loading ? (
        <TableLoading message="Memuat daftar perangkat tablet..." />
      ) : error ? (
        <TableError message={error} onRetry={fetchData} />
      ) : devices.length === 0 ? (
        <TableEmpty
          icon={<Tablet className="w-12 h-12" />}
          title="Belum Ada Tablet Terdaftar"
          description="Daftarkan perangkat tablet pertama agar pemindaian QR di gerbang sekolah dapat berjalan."
          actionLabel="Daftarkan Tablet Pertama"
          onAction={() => handleOpenForm()}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Nama Perangkat</th>
                  <th className="px-5 py-3.5">Android ID (Hardware Token)</th>
                  <th className="px-5 py-3.5">Status Akses</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {devices.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {d.device_name}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-semibold">
                        {d.android_id}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(d)}
                        disabled={toggleLoadingId === d.id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                          d.is_active
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 border border-slate-300 hover:bg-slate-200'
                        }`}
                        title="Klik untuk mengubah status aktif"
                      >
                        {d.is_active ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Aktif</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-slate-500" />
                            <span>Dinonaktifkan</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenForm(d)}
                          title="Ubah Tablet"
                          icon={<Edit2 className="w-4 h-4 text-amber-600" />}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingDevice(d)}
                          title="Hapus Tablet"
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
            Total {devices.length} tablet gerbang terdaftar
          </div>
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingDevice ? 'Ubah Data Tablet' : 'Daftarkan Tablet Gerbang Baru'}
        description="Masukkan nama lokasi gerbang dan Android ID hardware perangkat"
        maxWidth="md"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
              {formError}
            </div>
          )}

          <FormField label="Nama Perangkat (Lokasi)" htmlFor="device-name" required>
            <input
              id="device-name"
              type="text"
              required
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="Contoh: Tablet Gerbang Depan"
              className={inputClassName}
            />
          </FormField>

          <FormField
            label="Android ID (Hardware Token)"
            htmlFor="device-android-id"
            required
            hint="Dapat dilihat pada menu pengaturan info tablet"
          >
            <input
              id="device-android-id"
              type="text"
              required
              value={androidId}
              onChange={(e) => setAndroidId(e.target.value)}
              placeholder="Contoh: 9774d56d682e549c atau TAB-GERBANG-DEPAN"
              className={`${inputClassName} font-mono`}
            />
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
            <Button type="submit" variant="primary" size="sm" isLoading={formSubmitting}>
              {editingDevice ? 'Simpan Perubahan' : 'Daftarkan Perangkat'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!deletingDevice}
        onClose={() => setDeletingDevice(null)}
        onConfirm={handleDelete}
        title="Hapus Perangkat Tablet"
        message={
          <>
            Apakah Anda yakin ingin menghapus perangkat{' '}
            <strong className="text-slate-800">{deletingDevice?.device_name}</strong>? Tablet ini
            tidak akan lagi diizinkan untuk memproses scan presensi siswa di gerbang.
          </>
        }
        confirmLabel="Ya, Hapus Tablet"
        isLoading={deleteLoading}
      />
    </div>
  );
};
