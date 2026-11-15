import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  School,
  Tablet,
  LogOut,
  QrCode,
} from "lucide-react";

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { label: "Dashboard", to: "/", icon: LayoutDashboard },
    { label: "Data Siswa", to: "/students", icon: GraduationCap },
    { label: "Data Kelas", to: "/classes", icon: School },
    { label: "Data Guru", to: "/users", icon: Users },
    { label: "Device", to: "/devices", icon: Tablet },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-800">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col shrink-0">
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-100 gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
            <QrCode className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-bold text-base text-slate-900 tracking-tight leading-none">
              SiPres
            </h1>
            <p className="text-xs text-slate-500 mt-1">Admin Portal</p>
          </div>
        </div>

        {/* Navigation */}
        <nav
          className="flex-1 p-3 space-y-1 overflow-y-auto"
          aria-label="Menu Utama"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isActive
                      ? "bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600 pl-2"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
                  }`
                }
              >
                <Icon
                  className="w-4 h-4 shrink-0 text-slate-500"
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-slate-100 bg-slate-50">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {user?.username}
              </p>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-blue-100 text-blue-800 uppercase">
                {user?.role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              type="button"
              aria-label="Keluar dari akun"
              title="Keluar"
              className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-10"></header>

        {/* Page Body */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
