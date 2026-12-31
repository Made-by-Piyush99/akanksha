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
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#f9f5ef] px-4 py-12 text-[#1c1614]">
      <div className="w-full max-w-md border border-[#1c1614]/15 bg-[#fcfaf6] p-8 sm:p-10">
        <div className="mb-6 flex items-center justify-between border-b border-[#1c1614]/12 pb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 editorial-label text-[#665852] hover:text-[#1c1614]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Issue
          </Link>
          <span className="editorial-label text-[#9b2c35]">
            Editorial Admin
          </span>
        </div>

        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center border border-[#9b2c35]/30 bg-[#9b2c35]/8 text-[#9b2c35]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-medium italic">Admin Sign In</h1>
          <p className="mt-1 text-sm text-[#665852]">
            Manage portraits, letters, notes, music &amp; editions.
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
            <label htmlFor="admin-username" className="editorial-label mb-2 block text-[#665852]">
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
              className="w-full border border-[#1c1614]/20 bg-[#f9f5ef] px-4 py-2.5 text-sm text-[#1c1614] placeholder:text-[#665852]/60 focus:border-[#9b2c35] focus:outline-none focus:ring-1 focus:ring-[#9b2c35]/30"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="editorial-label mb-2 block text-[#665852]">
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
                className="w-full border border-[#1c1614]/20 bg-[#f9f5ef] py-2.5 pl-4 pr-11 text-sm text-[#1c1614] placeholder:text-[#665852]/60 focus:border-[#9b2c35] focus:outline-none focus:ring-1 focus:ring-[#9b2c35]/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#665852] hover:text-[#1c1614]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer bg-[#1c1614] px-5 py-3.5 editorial-label text-[#f9f5ef] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-relaxed text-[#665852]">
          Note: Only this admin dashboard requires login. Anyone with the public link can view the
          birthday celebration page.
        </p>
      </div>
    </div>
  );
}
