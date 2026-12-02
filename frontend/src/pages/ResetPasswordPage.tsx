import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Lock, ArrowRight, CheckCircle2, AlertCircle, Mail, KeyRound, Eye, EyeOff } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { AuthShowcasePanel } from '../components/auth/AuthShowcasePanel.js';
import { BrandLogo } from '../components/common/BrandLogo.js';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const prefillEmail = searchParams.get('email') || '';
  const navigate = useNavigate();
  const { profile } = useAuth();

  const [email, setEmail] = useState(prefillEmail);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      await api.post('/auth/reset-password', {
        ...(token ? { token } : { email, otp: otp.trim() }),
        newPassword,
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid or expired reset verification.');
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
              title={profile?.projectDisplayName || 'MASTER DESK'}
              subtitle="SCHOOL MANAGEMENT SYSTEM"
              theme="light"
              size="md"
            />
          </div>

          <h1 className="text-xl font-extrabold text-[#07365B] mb-1">Set New Password</h1>
          <p className="text-xs text-[#172B3A]/75 mb-5">
            Create a new secure password for your administrator account.
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="p-5 rounded-xl bg-[#EEF5FA] border border-[#B0CFE7] text-center space-y-2">
              <CheckCircle2 className="w-7 h-7 mx-auto text-[#F58220]" />
              <p className="font-extrabold text-sm text-[#07365B]">Password updated successfully!</p>
              <p className="text-xs text-[#172B3A]/80">Redirecting to login portal...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!token && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#07365B] uppercase tracking-wider mb-1.5">
                      Admin Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#F58220]"
                        placeholder="Enter administrator email"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#07365B] uppercase tracking-wider mb-1.5">
                      6-Digit Verification OTP
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-4 py-2.5 text-sm font-mono font-bold tracking-[0.25em] text-[#07365B] focus:bg-white focus:outline-none focus:border-[#F58220]"
                        placeholder="000000"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-[#07365B] uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-11 py-2.5 text-sm text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#F58220]"
                    placeholder="Min 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#0B4F7A]/70 hover:text-[#07365B] cursor-pointer"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#07365B] uppercase tracking-wider mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#172B3A] focus:bg-white focus:outline-none focus:border-[#F58220]"
                    placeholder="Repeat password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#F58220] hover:bg-[#FF9B38] text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-[#F58220]/25 flex items-center justify-center space-x-2 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Save Password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-5 pt-4 border-t border-[#EEF5FA] text-center">
            <Link to="/login" className="text-xs font-semibold text-[#0B4F7A] hover:text-[#F58220]">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
