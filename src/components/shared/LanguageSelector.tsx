import React from 'react';
import { Globe } from 'lucide-react';
import { useMonsoonStore } from '@/store/useMonsoonStore';
import { LanguageCode } from '@/types/monsoonwatch';

const LANG_OPTIONS: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'mr', label: 'मराठी' },
];

export const LanguageSelector: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const language = useMonsoonStore((s) => s.language);
  const setLanguage = useMonsoonStore((s) => s.setLanguage);

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 ${
        dark
          ? 'bg-slateNavy border-slate-700 text-slate-100'
          : 'bg-white border-slate-300 text-slate-800'
      }`}
      role="group"
      aria-label="Language selection"
    >
      <Globe className="w-4 h-4 text-intelligenceCyan shrink-0" aria-hidden="true" />
      <select
        aria-label="Select application language"
        value={language}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        className={`text-sm font-medium bg-transparent focus:outline-none cursor-pointer pr-1 ${
          dark ? 'text-slate-100 [&>option]:bg-midnight' : 'text-slate-800'
        }`}
      >
        {LANG_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};
