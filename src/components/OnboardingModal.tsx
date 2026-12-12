import React, { useState, useEffect } from 'react';
import { GrandAirLogo } from './GrandAirLogo';
import { CustomerProfile } from '../types';
import { 
  User, 
  Phone, 
  ShieldCheck, 
  ArrowRight, 
  Fan
} from 'lucide-react';

interface OnboardingModalProps {
  initialProfile: CustomerProfile | null;
  onSaveProfile: (profile: CustomerProfile) => void;
  canClose?: boolean;
  onClose?: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  initialProfile,
  onSaveProfile,
  canClose = false,
  onClose
}) => {
  const [name, setName] = useState(initialProfile?.name || '');
  const [phone, setPhone] = useState(initialProfile?.phone || '');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(initialProfile?.name || '');
    setPhone(initialProfile?.phone || '');
    setError('');
  }, [initialProfile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name');
      return;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    setError('');
    onSaveProfile({
      name: name.trim(),
      phone: phone.trim(),
      address: initialProfile?.address || '',
      email: initialProfile?.email || '',
      registeredAt: initialProfile?.registeredAt || new Date().toISOString()
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden my-4 sm:my-8">
        
        {/* Top Header Banner */}
        <div className="bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 p-6 text-white relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
              <Fan className="w-6 h-6 text-white" />
            </div>
            <GrandAirLogo variant="light" accent="blue" className="h-7 w-auto" />
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Customer Warranty Registration
          </h2>
          <p className="text-blue-100 text-xs mt-1 leading-relaxed">
            Register your name and mobile number to scan Grand Air fan boxes and activate your official 24-month manufacturer warranty.
          </p>

          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
            <span>24-Month Factory Warranty & Authenticity Protection</span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              ⚠️ {error}
            </div>
          )}

          {/* 1. Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-blue-600" />
              <span>Full Name / Buyer Name *</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full bg-slate-50 border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium placeholder-slate-400 transition-all outline-none"
            />
          </div>

          {/* 2. Mobile Number */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-blue-600" />
              <span>Mobile Phone Number *</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-xs font-bold text-slate-400 font-mono">+91</span>
              <input
                type="tel"
                required
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 10-digit mobile number"
                className="w-full bg-slate-50 border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 rounded-xl pl-12 pr-3.5 py-2.5 text-xs text-slate-900 font-mono font-medium placeholder-slate-400 transition-all outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex gap-2">
            {canClose && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <span>Continue to QR Scanner</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
