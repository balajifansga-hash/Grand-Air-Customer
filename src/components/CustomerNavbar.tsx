import React from 'react';
import { CustomerProfile } from '../types';
import { 
  Fan, 
  User, 
  QrCode, 
  LogOut, 
  ShieldCheck
} from 'lucide-react';

interface CustomerNavbarProps {
  profile: CustomerProfile | null;
  onOpenScanner: () => void;
  onEditProfile: () => void;
  onLogout: () => void;
  activeCount?: number;
}

export const CustomerNavbar: React.FC<CustomerNavbarProps> = ({
  profile,
  onOpenScanner,
  onEditProfile,
  onLogout,
  activeCount = 0
}) => {
  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-2.5 cursor-pointer select-none min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-700 flex items-center justify-center shadow-md shadow-blue-500/20 group flex-shrink-0">
              <Fan className="w-4 h-4 sm:w-5 sm:h-5 text-white group-hover:rotate-180 transition-transform duration-700" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-black tracking-wider text-slate-900 font-sans whitespace-nowrap">
                  GRAND AIR
                </span>
                <span className="hidden sm:inline-block text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                  Customer
                </span>
              </div>
              <div className="hidden sm:block text-[10px] text-slate-400 font-medium -mt-0.5">
                Official 24-Month Warranty Portal
              </div>
            </div>
          </div>

          {/* Action buttons & Profile */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {/* Warranty Status Pill */}
            {profile && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>24-Month Warranty Active</span>
              </div>
            )}

            {/* Scan Product Button */}
            <button
              onClick={onOpenScanner}
              className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-[11px] sm:text-xs shadow-md shadow-blue-500/20 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <QrCode className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="sm:hidden">Scan</span>
              <span className="hidden sm:inline">Scan Box QR</span>
            </button>

            {/* Customer Profile badge & Logout */}
            {profile ? (
              <div className="flex items-center gap-1 sm:gap-1.5 border-l border-slate-200 pl-1.5 sm:pl-3">
                <button
                  onClick={onEditProfile}
                  className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-800 font-semibold transition-all cursor-pointer"
                  title="Edit Customer Profile"
                >
                  <User className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                  <span className="max-w-[52px] sm:max-w-[120px] truncate">{profile.name}</span>
                </button>
                <button
                  onClick={onLogout}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  title="Switch Customer / Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onEditProfile}
                className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
