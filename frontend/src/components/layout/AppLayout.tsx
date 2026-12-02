import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Armchair,
  Users,
  CreditCard,
  BellRing,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { getImageUrl } from '../../utils/imageUrl.js';
import { BrandLogo } from '../common/BrandLogo.js';

export const AppLayout: React.FC = () => {
  const { admin, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/floors', label: 'Floor Plan & Seats', icon: Armchair },
    { to: '/students', label: 'Students', icon: Users },
    { to: '/fees', label: 'Fees & Invoices', icon: CreditCard },
    { to: '/reminders', label: 'Reminders', icon: BellRing },
    { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/settings', label: 'Library Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const displayTitle =
    profile?.projectDisplayName && !profile.projectDisplayName.toLowerCase().includes('apex')
      ? profile.projectDisplayName
      : profile?.name && !profile.name.toLowerCase().includes('apex')
      ? profile.name
      : 'MASTER DESK';

  const displaySubtitle =
    profile?.tagline && !profile.tagline.toLowerCase().includes('silent haven')
      ? profile.tagline
      : 'SCHOOL MANAGEMENT SYSTEM';

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#172B3A] flex flex-col md:flex-row">
      {/* Desktop Sidebar - Fixed Navy Blue */}
      <aside className="hidden md:flex flex-col w-64 bg-[#07365B] text-white border-r border-[#0B4F7A]/60 shrink-0 select-none fixed top-0 bottom-0 left-0 h-screen z-40 shadow-xl shadow-[#07365B]/15">
        {/* Brand Header */}
        <div className="h-16 shrink-0 flex items-center px-4 border-b border-[#0B4F7A]/60 bg-[#052946]">
          <BrandLogo
            logoUrl={profile?.logoUrl}
            title={displayTitle}
            subtitle={displaySubtitle}
            theme="dark"
            size="md"
          />
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#F58220] text-white shadow-md shadow-[#041C32]/40 font-bold'
                      : 'text-slate-200/85 hover:text-white hover:bg-[#0B4F7A]/70'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Admin Profile & Logout */}
        <div className="p-4 border-t border-[#0B4F7A]/60 bg-[#052946] shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center space-x-3 overflow-hidden">
              {admin?.avatarUrl ? (
                <img
                  src={getImageUrl(admin.avatarUrl)}
                  alt={admin.name}
                  className="w-9 h-9 rounded-full object-cover border-2 border-[#F58220] shrink-0"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#0B4F7A] border border-[#FF9B38]/60 flex items-center justify-center shrink-0 text-[#FF9B38] font-bold text-sm">
                  {admin?.name?.charAt(0) || 'A'}
                </div>
              )}
              <div className="truncate">
                <p className="text-xs font-bold text-white truncate">
                  {admin?.name || 'Administrator'}
                </p>
                <p className="text-[11px] text-slate-300 truncate">{admin?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 text-slate-300 hover:text-[#FF9B38] hover:bg-[#0B4F7A] rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header - Sticky */}
      <div className="md:hidden sticky top-0 z-30 bg-[#07365B] text-white border-b border-[#0B4F7A] flex items-center justify-between px-4 h-16 shrink-0 shadow-md">
        <BrandLogo
          logoUrl={profile?.logoUrl}
          title={displayTitle}
          subtitle={displaySubtitle}
          theme="dark"
          size="sm"
        />
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Menu"
          className="p-2 text-slate-200 hover:text-[#FF9B38] rounded-lg hover:bg-[#0B4F7A]"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#052946] border-b border-[#0B4F7A] px-4 py-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-[#F58220] text-white font-bold' : 'text-slate-200 hover:bg-[#0B4F7A]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
          <div className="pt-3 border-t border-[#0B4F7A] flex items-center justify-between">
            <span className="text-xs text-slate-300 truncate">{admin?.email}</span>
            <button
              onClick={handleLogout}
              className="text-xs font-semibold text-[#FF9B38] flex items-center space-x-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-h-screen md:pl-64 overflow-x-hidden w-full max-w-full bg-[#F4F7FA]">
        <Outlet />
      </main>
    </div>
  );
};
