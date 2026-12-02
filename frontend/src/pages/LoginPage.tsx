import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { AuthShowcasePanel } from '../components/auth/AuthShowcasePanel.js';
import { BrandLogo } from '../components/common/BrandLogo.js';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isConfigured, profile, refreshProfile } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    refreshProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, res.data.admin);
      navigate('/');
    } catch (err: any) {
      const apiError = err.response?.data?.error;
      if (apiError) {
        setError(apiError);
      } else if (!err.response) {
        setError('Unable to connect to the server. Please verify the backend service is running.');
      } else if (err.response.status >= 500) {
        setError(
          `Server error (${err.response.status}). The backend API may be offline or restarting — please check PM2 status/logs.`
        );
      } else {
        setError(`Login failed (${err.response.status}). Please verify your credentials and try again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col lg:flex-row overflow-x-hidden">
      {/* Left Side — Showcase Slideshow */}
      <AuthShowcasePanel logoUrl={profile?.logoUrl} />

      {/* Right Side — Clean Minimalist Admin Login */}
      <div className="w-full lg:w-[42%] flex-1 flex flex-col justify-center items-center px-4 py-8 sm:px-8 lg:px-12 bg-white">
        <div className="w-full max-w-md space-y-6">
          <div className="pb-5 border-b border-slate-100">
            <BrandLogo
              logoUrl={profile?.logoUrl}
              title={profile?.projectDisplayName || 'MASTER DESK'}
              subtitle="SCHOOL MANAGEMENT SYSTEM"
              theme="light"
              size="lg"
            />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Administrator Login
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Sign in to access your management dashboard.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start space-x-2.5 text-rose-700 text-xs sm:text-sm font-medium">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 font-medium focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                  placeholder="Enter your admin email"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-11 py-3 text-sm text-slate-900 font-medium focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md shadow-blue-600/20 flex items-center justify-center space-x-2 transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {!isConfigured && (
            <div className="pt-4 border-t border-slate-100 text-center">
              <Link
                to="/setup"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                No administrator configured yet? Run initial setup &rarr;
              </Link>
            </div>
          )}

          <p className="pt-4 text-[11px] text-slate-400 text-center">
            &copy; {new Date().getFullYear()} MASTER DESK &mdash; School Management System
          </p>
        </div>
      </div>
    </div>
  );
};
