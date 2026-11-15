import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import {
  GraduationCap,
  School,
  Users,
  Tablet,
  QrCode,
  FileSpreadsheet,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface DashboardStats {
  totalStudents: number;
  totalClasses: number;
  totalUsers: number;
  totalDevices: number;
  activeDevices: number;
}

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [studentsRes, classesRes, usersRes, devicesRes] = await Promise.all(
        [
          api.get("/admin/students"),
          api.get("/admin/classes"),
          api.get("/admin/users"),
          api.get("/admin/devices"),
        ],
      );

      const students = studentsRes.data?.students || [];
      const classes = classesRes.data?.classes || [];
      const users = usersRes.data?.users || [];
      const devices = devicesRes.data?.devices || [];

      setStats({
        totalStudents: students.length,
        totalClasses: classes.length,
        totalUsers: users.length,
        totalDevices: devices.length,
        activeDevices: devices.filter((d: any) => d.is_active).length,
      });
    } catch (err: any) {
      console.error("Error fetching dashboard stats:", err);
      setError(
        err.response?.data?.message ||
          "Gagal memuat ringkasan data dari server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Memuat ringkasan sistem presensi...
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 bg-white border border-slate-200 rounded-xl p-5 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center bg-white border border-rose-200 rounded-xl max-w-lg mx-auto my-12">
        <AlertCircle
          className="w-10 h-10 text-rose-600 mx-auto mb-3"
          aria-hidden="true"
        />
        <h3 className="text-base font-semibold text-slate-900">
          Kendala Memuat Data
        </h3>
        <p className="text-sm text-slate-600 mt-1 mb-5">{error}</p>
        <button
          onClick={fetchDashboardData}
          type="button"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Coba Muat Ulang</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Ringkasan Sistem
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Data operasional presensi terhubung langsung ke database lokal sekolah
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Siswa */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Total Siswa
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {stats?.totalStudents || 0}
          </p>
          <p className="text-xs text-slate-500 mt-1">Siswa terdaftar aktif</p>
        </div>

        {/* Kelas */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Total Kelas
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <School className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {stats?.totalClasses || 0}
          </p>
          <p className="text-xs text-slate-500 mt-1">Kelas</p>
        </div>

        {/* Guru / Users */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Guru dan Akun
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {stats?.totalUsers || 0}
          </p>
          <p className="text-xs text-slate-500 mt-1">Pengguna sistem</p>
        </div>

        {/* Tablet Gerbang */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Tablet Gerbang
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Tablet className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {stats?.totalDevices || 0}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {stats?.activeDevices || 0} perangkat aktif memindai
          </p>
        </div>
      </div>

      {/* Quick Action Navigation */}
      <div>
        <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
          Aksi Cepat Administrator
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/students"
            className="p-4 bg-white border border-slate-200 hover:border-blue-400 hover:shadow-xs rounded-xl transition-all group flex items-start gap-3"
          >
            <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <QrCode className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Cetak Kartu QR Siswa
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Generate kode QR satuan maupun batch per kelas untuk cetak kartu
                fisik
              </p>
            </div>
          </Link>

          <Link
            to="/students"
            className="p-4 bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-xs rounded-xl transition-all group flex items-start gap-3"
          >
            <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Import dan Export Excel
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Unggah data siswa massal atau perbarui kenaikan kelas via
                spreadsheet
              </p>
            </div>
          </Link>

          <Link
            to="/devices"
            className="p-4 bg-white border border-slate-200 hover:border-amber-400 hover:shadow-xs rounded-xl transition-all group flex items-start gap-3"
          >
            <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Tablet className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Kelola Perangkat Tablet
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Daftarkan Android ID tablet gerbang dan kontrol izin pemindaian
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};
