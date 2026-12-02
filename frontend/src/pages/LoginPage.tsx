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
    <div className="min-h-screen w-full bg-[#F4F7FA] flex flex-col lg:flex-row overflow-x-hidden">
      {/* Left Side (~60%) — Educational Photography Slideshow */}
      <AuthShowcasePanel logoUrl={profile?.logoUrl} />

      {/* Right Side (~40%) — Admin Login Panel */}
      <div className="w-full lg:w-[40%] flex-1 flex flex-col justify-center items-center px-4 py-8 sm:px-8 lg:px-10 bg-[#F4F7FA]">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#D8E7F3] shadow-xl shadow-[#07365B]/10 p-6 sm:p-8">
          {/* Official Master Desk Logo above Login Form */}
          <div className="flex justify-center pb-5 mb-6 border-b border-[#EEF5FA]">
            <BrandLogo
              logoUrl={profile?.logoUrl}
              title={profile?.projectDisplayName || 'MASTER DESK'}
              subtitle="SCHOOL MANAGEMENT SYSTEM"
              theme="light"
              size="lg"
            />
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-[#07365B] tracking-tight">
              Administrator Login
            </h1>
            <p className="text-sm text-[#172B3A]/75 mt-1">
              Sign in to access your management dashboard.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start space-x-2.5 text-rose-700 text-xs sm:text-sm font-medium">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold text-[#07365B] uppercase tracking-wider mb-1.5"
              >
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-4 py-3 text-sm text-[#172B3A] font-medium focus:bg-white focus:outline-none focus:border-[#F58220] focus:ring-2 focus:ring-[#F58220]/20 transition"
                  placeholder="Enter your admin email"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold text-[#07365B] uppercase tracking-wider"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#0B4F7A] hover:text-[#F58220] transition"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#0B4F7A]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#F4F7FA] border border-[#D8E7F3] rounded-xl pl-10 pr-11 py-3 text-sm text-[#172B3A] font-medium focus:bg-white focus:outline-none focus:border-[#F58220] focus:ring-2 focus:ring-[#F58220]/20 transition"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#0B4F7A]/70 hover:text-[#07365B] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-[#F58220] hover:bg-[#FF9B38] active:bg-[#DC6B0C] text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-[#F58220]/25 flex items-center justify-center space-x-2 transition disabled:opacity-60 cursor-pointer"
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
            <div className="mt-5 pt-4 border-t border-[#EEF5FA] text-center">
              <Link
                to="/setup"
                className="text-xs font-semibold text-[#0B4F7A] hover:text-[#F58220] hover:underline"
              >
                No administrator configured yet? Run initial setup &rarr;
              </Link>
            </div>
          )}
        </div>

        <p className="mt-6 text-[11px] font-medium text-[#07365B]/60 text-center">
          &copy; {new Date().getFullYear()} MASTER DESK &mdash; School Management System
        </p>
      </div>
    </div>
  );
};
