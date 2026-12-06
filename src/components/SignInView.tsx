import React, { useState } from 'react';
import { usePortal } from '../context/PortalContext';
import { PERSONAS } from '../data/seed';
import { ManeLogo } from './ManeLogo';

export function SignInView() {
  const { signIn } = usePortal();
  const [email, setEmail] = useState('maya.lin@maneindia.com');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [showResetBox, setShowResetBox] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(`Verified ${email} — opening Mane India portal...`);
    window.setTimeout(() => {
      signIn(email);
    }, 320);
  };

  const handleSso = (provider: string) => {
    setNotice(`Signing in with ${provider}...`);
    window.setTimeout(() => {
      signIn(email);
    }, 450);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-gutter-lg py-section bg-light-surface">
      <main className="w-full max-w-[420px] flex flex-col gap-gutter-lg">
        {/* Brand Identity */}
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <ManeLogo size="lg" />
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Sign in to Mane India
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Submit expense claims, log sales visit reports, and send approvals to your reporting manager.
          </p>
        </div>

        {/* Auth Card */}
        <article className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Work email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@maneindia.com"
                autoComplete="email"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <label htmlFor="password-input" className="font-label text-label-lg text-light-on-surface">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowResetBox((prev) => !prev);
                    setResetSent(false);
                  }}
                  className="font-label text-label-sm text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative flex items-center">
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-gutter-md pr-10 py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {showResetBox && (
              <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
                <p className="font-body text-body-md text-light-on-surface">
                  {resetSent
                    ? `Password reset instructions sent to ${email}.`
                    : `Send a password reset link to ${email || 'your Mane India email'}?`}
                </p>
                {!resetSent && (
                  <button
                    type="button"
                    onClick={() => setResetSent(true)}
                    className="self-start px-gutter-md py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-primary hover:bg-light-surface-container"
                  >
                    Send reset link
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              className="mt-gutter-xs w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-120 ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>Sign in to Mane India</span>
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-gutter-md">
            <span className="flex-1 h-px bg-light-outline-variant" />
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
              Or continue with
            </span>
            <span className="flex-1 h-px bg-light-outline-variant" />
          </div>

          {/* Corporate SSO Alternatives */}
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => handleSso('Google Workspace SSO')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                shield_person
              </span>
              <span>Google SSO</span>
            </button>
            <button
              type="button"
              onClick={() => handleSso('Okta Verify')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg whitespace-nowrap transition-colors duration-120 ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                key
              </span>
              <span>Okta SSO</span>
            </button>
          </div>

          {/* Quick Role Fill for Testing */}
          <div className="pt-gutter-sm border-t border-light-surface-container flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Quick role selection
            </span>
            <div className="flex flex-wrap gap-gutter-xs">
              {PERSONAS.map((persona) => (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => setEmail(persona.email)}
                  className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm border transition-colors ${
                    email.toLowerCase() === persona.email.toLowerCase()
                      ? 'bg-light-surface-variant border-light-primary text-light-on-surface'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {persona.name} ({persona.isManager ? 'Manager' : persona.isSales ? 'Sales' : 'Employee'})
                </button>
              ))}
            </div>
          </div>

          {notice && (
            <p
              role="status"
              className="rounded bg-success-container text-on-success-container px-gutter-md py-gutter-sm font-body text-body-md text-center"
            >
              {notice}
            </p>
          )}
        </article>

        {/* Footer Note */}
        <p className="font-label text-label-sm text-light-on-surface-variant text-center">
          Mane India Expense &amp; Visit Portal · Need access? Contact finance-ops@maneindia.com
        </p>
      </main>
    </div>
  );
}
