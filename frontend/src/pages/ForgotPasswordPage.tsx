import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  Terminal,
} from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { AuthShowcasePanel } from '../components/auth/AuthShowcasePanel.js';
import { BrandLogo } from '../components/common/BrandLogo.js';

type RecoveryStep = 'EMAIL' | 'OTP' | 'NEW_PASSWORD' | 'DONE';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();

  const [step, setStep] = useState<RecoveryStep>('EMAIL');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [verifiedToken, setVerifiedToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [smtpAlert, setSmtpAlert] = useState<{
    message: string;
    missingConfig?: string[];
    recoveryHint?: string;
  } | null>(null);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSmtpAlert(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/forgot-password', { email });
      setInfoMessage(
        res.data?.message ||
          'If an administrator account exists for that email, a 6-digit verification code has been sent.'
      );
      setStep('OTP');
    } catch (err: any) {
      const data = err.response?.data;
      if (err.response?.status === 503 || data?.code === 'SMTP_NOT_CONFIGURED') {
        setSmtpAlert({
          message:
            data?.error ||
            'Email delivery (SMTP) is not configured on this server. Password reset cannot be simulated.',
          missingConfig: data?.missingConfig || [],
          recoveryHint: data?.recoveryHint,
        });
      } else {
        setError(data?.error || 'Unable to process password recovery request. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/verify-otp', { email, otp: otp.trim() });
      setVerifiedToken(res.data.resetToken);
      setInfoMessage(res.data.message || 'Verification code accepted.');
      setStep('NEW_PASSWORD');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        token: verifiedToken,
        newPassword,
      });
      setStep('DONE');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update password. Please restart recovery.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col lg:flex-row overflow-x-hidden">
      <AuthShowcasePanel logoUrl={profile?.logoUrl} />

      <div className="w-full lg:w-[42%] flex-1 flex flex-col justify-center items-center px-4 py-8 sm:px-8 lg:px-12 bg-white">
        <div className="w-full max-w-md space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <BrandLogo
              logoUrl={profile?.logoUrl}
              title={profile?.projectDisplayName || 'MASTER DESK'}
              subtitle="SCHOOL MANAGEMENT SYSTEM"
              theme="light"
              size="sm"
            />
            <Link
              to="/login"
              className="inline-flex items-center space-x-1 text-xs font-semibold text-slate-500 hover:text-blue-600 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Login</span>
            </Link>
          </div>

          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Administrator Password Recovery
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {step === 'EMAIL' && 'Enter your registered administrator email to receive a 6-digit OTP.'}
              {step === 'OTP' && 'Enter the 6-digit verification code sent to your email.'}
              {step === 'NEW_PASSWORD' && 'Choose a strong new password for your administrator account.'}
              {step === 'DONE' && 'Your password has been updated securely.'}
            </p>
          </div>

          {step !== 'DONE' && (
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'EMAIL', label: '1. Email' },
                { key: 'OTP', label: '2. Verify OTP' },
                { key: 'NEW_PASSWORD', label: '3. New Password' },
              ].map((s, index) => {
                const stepOrder = { EMAIL: 0, OTP: 1, NEW_PASSWORD: 2, DONE: 3 }[step];
                const active = index === stepOrder;
                const completed = index < stepOrder;
                return (
                  <div
                    key={s.key}
                    className={`text-center py-1.5 px-2 rounded-lg text-[11px] font-semibold border ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : completed
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-slate-50 text-slate-400 border-slate-200'
                    }`}
                  >
                    {s.label}
                  </div>
                );
              })}
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {smtpAlert && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-slate-800 text-xs space-y-2.5">
              <div className="flex items-start space-x-2 font-bold text-amber-800">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>SMTP Email Delivery Not Configured</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{smtpAlert.message}</p>
              {smtpAlert.missingConfig && smtpAlert.missingConfig.length > 0 && (
                <div className="bg-white border border-amber-200 rounded-lg p-2.5">
                  <p className="font-semibold text-[11px] text-slate-800 mb-1">Missing Configuration:</p>
                  <ul className="list-disc list-inside space-y-0.5 font-mono text-[11px] text-amber-800">
                    {smtpAlert.missingConfig.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="bg-slate-900 text-white rounded-lg p-2.5 space-y-1">
                <div className="flex items-center space-x-1.5 text-[11px] font-semibold text-blue-300">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Direct Server Recovery (Preserves Existing Account):</span>
                </div>
                <code className="block font-mono text-[11px] text-slate-200 break-all">
                  npm run admin:reset-password
                </code>
              </div>
            </div>
          )}

          {step === 'EMAIL' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Registered Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 font-medium focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                    placeholder="Enter administrator email"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md shadow-blue-600/20 flex items-center justify-center space-x-2 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Send Verification OTP</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {step === 'OTP' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {infoMessage && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-medium">
                  {infoMessage}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  6-Digit Verification OTP
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-base font-mono font-bold tracking-[0.35em] text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                    placeholder="000000"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md shadow-blue-600/20 flex items-center justify-center space-x-2 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Verify Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOtp('');
                  setError(null);
                  setStep('EMAIL');
                }}
                className="w-full text-xs font-semibold text-slate-500 hover:text-blue-600 py-1 cursor-pointer"
              >
                Use a different email address
              </button>
            </form>
          )}

          {step === 'NEW_PASSWORD' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  New Password (Min 8 characters)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showNewPwd ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-11 py-3 text-sm text-slate-900 font-medium focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPwd((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 font-medium focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                    placeholder="Re-enter new password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md flex items-center justify-center space-x-2 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Update Administrator Password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {step === 'DONE' && (
            <div className="p-5 rounded-xl bg-blue-50 border border-blue-200 text-center space-y-2.5">
              <CheckCircle2 className="w-8 h-8 text-blue-600 mx-auto" />
              <p className="font-bold text-sm text-slate-900">Password Reset Successful</p>
              <p className="text-xs text-slate-600">
                Your existing administrator password has been updated. Redirecting to login...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
