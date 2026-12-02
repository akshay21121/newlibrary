import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { AuthShowcasePanel } from '../components/auth/AuthShowcasePanel.js';
import { BrandLogo } from '../components/common/BrandLogo.js';

export const SetupPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, profile } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/auth/setup', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
      });

      login(res.data.token, res.data.admin);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Setup failed. An administrator may already exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F7FA] flex flex-col lg:flex-row overflow-x-hidden">
      <AuthShowcasePanel logoUrl={profile?.logoUrl} />

      <div className="w-full lg:w-[40%] flex-1 flex flex-col justify-center items-center px-4 py-8 sm:px-8 lg:px-10 bg-[#F4F7FA]">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#D8E7F3] shadow-xl shadow-[#07365B]/10 p-6 sm:p-8">
          <div className="flex justify-center pb-4 mb-5 border-b border-[#EEF5FA]">
            <BrandLogo
              logoUrl={profile?.logoUrl}
              title="MASTER DESK"
              subtitle="SCHOOL MANAGEMENT SYSTEM"
              theme="light"
              size="md"
            />
          </div>

          <h1 className="text-xl font-extrabold text-[#07365B]">Initial Admin Setup</h1>
          <p className="text-xs text-[#172B3A]/75 mt-1 mb-5">
            Configure your primary administrator account
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#07365B] uppercase tracking-wider mb-1">
                Admin Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#F58220]"
                  placeholder="Administrator Name"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#07365B] uppercase tracking-wider mb-1">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#F58220]"
                  placeholder="admin@school.edu"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#07365B] uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#F58220]"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#07365B] uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#F58220]"
                  placeholder="Min 8 characters"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#07365B] uppercase tracking-wider mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#F58220]"
                  placeholder="Repeat password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-[#F58220] hover:bg-[#FF9B38] text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-[#F58220]/25 flex items-center justify-center space-x-2 transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Administrator Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
