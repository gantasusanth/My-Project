import { useState } from 'react';
import { MANE_LOGO_URL } from '../data/seed';

interface ManeLogoProps {
  className?: string;
  size?: 'sm' | 'lg';
}

export function ManeLogo({ className = '', size = 'sm' }: ManeLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-sm bg-light-primary text-light-on-primary font-display font-bold shrink-0 ${
          size === 'lg' ? 'w-20 h-20 text-headline-lg' : 'w-8 h-8 text-label-sm'
        } ${className}`}
        aria-label="Mane India logo"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className={size === 'lg' ? 'w-11 h-11' : 'w-5 h-5'}
          aria-hidden="true"
        >
          <path
            d="M6 24V8l10 9 10-9v16"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="22" r="2" fill="#A3FAEF" />
        </svg>
      </span>
    );
  }

  return (
    <img
      src={MANE_LOGO_URL}
      alt="Mane India logo"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={
        size === 'lg'
          ? `h-20 w-auto object-contain rounded ${className}`
          : `w-8 h-8 object-cover rounded-sm border border-light-outline-variant ${className}`
      }
    />
  );
}
