import { type FormEvent, useState } from 'react';
import { Eye, EyeOff, Moon, RefreshCw, Sun } from 'lucide-react';
import type { BackendMode } from '../../lib/api';

interface AdminLoginProps {
  apiAvailable: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onBackToPortfolio: () => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onEnterPreview: () => void;
  onRetryConnection: () => Promise<void>;
  retryingConnection: boolean;
  error: string;
  loading: boolean;
  mode: BackendMode;
}

export function AdminLogin({
  apiAvailable,
  isDark,
  onToggleTheme,
  onBackToPortfolio,
  onLogin,
  onEnterPreview,
  onRetryConnection,
  retryingConnection,
  error,
  loading,
}: AdminLoginProps) {
  const [email, setEmail] = useState('mcrei1018@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onLogin(email.trim(), password);
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-cream-50 px-5 py-8 text-cocoa-950 dark:bg-cocoa-950 dark:text-cream-50">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-1 sm:px-5 lg:px-9">
        <button
          type="button"
          onClick={onBackToPortfolio}
          className="text-sm font-medium text-cocoa-700 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 dark:text-cocoa-300 dark:decoration-cocoa-700 dark:hover:text-white"
        >
          Back to Portfolio
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-cream-200 bg-white text-cocoa-700 transition-colors hover:border-cocoa-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 dark:border-cocoa-800 dark:bg-cocoa-900 dark:text-cocoa-200"
        >
          {isDark ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <main className="mx-auto my-10 w-full max-w-md">
        <div className="rounded-xl border border-cream-200 bg-white p-7 sm:p-9 dark:border-cocoa-800 dark:bg-cocoa-900">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-cocoa-950 dark:text-white">
              Owner Sign In
            </h1>
            <span className="text-xs font-medium text-cocoa-600 dark:text-cocoa-300">
              {apiAvailable ? 'MySQL connected' : 'PHP API offline'}
            </span>
          </div>

          <p className="mt-2 text-sm text-cocoa-600 dark:text-cocoa-300">
            Manage profile details, skills, projects, inquiries, and activity logs.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-cocoa-900 dark:text-cream-100"
              >
                Owner email
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                inputMode="email"
                spellCheck={false}
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="mt-1.5 block w-full rounded-md border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-cocoa-950 transition-colors focus-visible:border-cocoa-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600/30 disabled:opacity-60 dark:border-cocoa-700 dark:bg-cocoa-950 dark:text-white dark:focus-visible:border-cocoa-400"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-cocoa-900 dark:text-cream-100"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter owner password…"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="block w-full rounded-md border border-cream-300 bg-white py-2.5 pl-3.5 pr-11 text-sm text-cocoa-950 transition-colors focus-visible:border-cocoa-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600/30 disabled:opacity-60 dark:border-cocoa-700 dark:bg-cocoa-950 dark:text-white dark:focus-visible:border-cocoa-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa-500 transition-colors hover:text-cocoa-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 dark:text-cocoa-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center rounded-md bg-cocoa-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cocoa-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300 dark:focus-visible:ring-offset-cocoa-900"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {!apiAvailable && (
            <div className="mt-6 rounded-lg border border-cream-200 bg-cream-50 p-4 dark:border-cocoa-800 dark:bg-cocoa-950/70">
              <p className="text-xs font-semibold text-cocoa-950 dark:text-white">
                PHP &amp; MySQL server is offline
              </p>
              <p className="mt-1 text-xs leading-relaxed text-cocoa-700 dark:text-cocoa-300">
                Start MySQL and run <code className="font-mono">php -S 127.0.0.1:8000</code> in
                the project root, then retry—or open Local Preview Mode to test the dashboard.
              </p>
              <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={onRetryConnection}
                  disabled={retryingConnection}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-cream-300 bg-white px-3 py-2 text-xs font-medium text-cocoa-900 transition-colors hover:border-cocoa-600 disabled:opacity-60 dark:border-cocoa-700 dark:bg-cocoa-900 dark:text-cream-100"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${retryingConnection ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{retryingConnection ? 'Checking…' : 'Retry Connection'}</span>
                </button>
                <button
                  type="button"
                  onClick={onEnterPreview}
                  className="inline-flex items-center justify-center rounded-md bg-cocoa-800 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-cocoa-700 dark:bg-cocoa-600 dark:hover:bg-cocoa-500"
                >
                  Local Preview Mode
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 border-t border-cream-200 pt-4 text-xs text-cocoa-500 dark:border-cocoa-800 dark:text-cocoa-400">
            Owner-only access protected by PDO prepared statements, bcrypt, and CSRF tokens.
          </p>
        </div>
      </main>

      <p className="text-center text-xs text-cocoa-500 dark:text-cocoa-400">
        Mharc Reinald Rigos — Owner CMS
      </p>
    </div>
  );
}
