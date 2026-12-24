import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, Terminal, ArrowLeft } from 'lucide-react';
import { api } from '../../lib/api';

export function AdminLogin({ hasAdmin, onLoggedIn }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await api.login(username.trim(), password);
      onLoggedIn(data.admin);
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#fdf8f5] px-4 py-12 text-[#2b2124]">
      <div className="w-full max-w-md rounded-3xl border border-[#edd7d9] bg-white p-8 shadow-xl sm:p-10">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6c5a5f] hover:text-[#2b2124]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Birthday Page
          </Link>
          <span className="rounded-full bg-[#fae9eb] px-3 py-1 text-xs font-semibold text-[#e06d78]">
            Private Admin
          </span>
        </div>

        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fae9eb] text-[#e06d78]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-semibold">Admin Sign In</h1>
          <p className="mt-1 text-sm text-[#6c5a5f]">
            Manage birthday details, photos, letter, theme &amp; surprise.
          </p>
        </div>

        {hasAdmin === false && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-xs text-amber-950"
          >
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold">
              <Terminal className="h-4 w-4" />
              No admin account created yet
            </div>
            <p className="leading-relaxed">
              For security, no default password is built into the code. Run this command inside the{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">backend</code> folder:
            </p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-amber-100/80 p-2 font-mono text-[11px]">
              npm run create-admin
            </pre>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-username" className="mb-1.5 block text-sm font-medium">
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] px-4 py-2.5 text-sm focus:border-[#e06d78] focus:outline-none focus:ring-2 focus:ring-[#e06d78]/30"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#edd7d9] bg-[#fdf8f5] py-2.5 pl-4 pr-11 text-sm focus:border-[#e06d78] focus:outline-none focus:ring-2 focus:ring-[#e06d78]/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#6c5a5f] hover:text-[#2b2124]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-xl bg-[#e06d78] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-relaxed text-[#6c5a5f]">
          Note: Only this admin dashboard requires login. Anyone with the public link can view the
          birthday celebration page.
        </p>
      </div>
    </div>
  );
}
