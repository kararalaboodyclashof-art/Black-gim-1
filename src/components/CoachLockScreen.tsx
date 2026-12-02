import React, { useRef, useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface CoachLockScreenProps {
  onUnlock: () => void;
}

const VALID_PIN = '2026';

export const CoachLockScreen: React.FC<CoachLockScreenProps> = ({ onUnlock }) => {
  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const [error, setError] = useState<string>('');
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const tryUnlock = (pinValue: string) => {
    if (pinValue === VALID_PIN) {
      setError('');
      onUnlock();
    } else {
      setError('رمز المرور غير صحيح؛ يرجى المحاولة مرة أخرى.');
      setDigits(['', '', '', '']);
      window.setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 20);
    }
  };

  const handleDigitChange = (idx: number, rawVal: string) => {
    const cleaned = rawVal.replace(/\D/g, '');
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[idx] = '';
        return next;
      });
      return;
    }

    // Handle paste of full 4 digits
    if (cleaned.length >= 4) {
      const sliced = cleaned.slice(0, 4).split('');
      setDigits(sliced);
      setError('');
      tryUnlock(sliced.join(''));
      return;
    }

    const char = cleaned.slice(-1);
    const nextDigits = [...digits];
    nextDigits[idx] = char;
    setDigits(nextDigits);
    setError('');

    if (idx < 3) {
      inputRefs.current[idx + 1]?.focus();
    } else {
      const fullPin = nextDigits.join('');
      if (fullPin.length === 4) {
        tryUnlock(fullPin);
      }
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'Enter') {
      const fullPin = digits.join('');
      if (fullPin.length === 4) {
        tryUnlock(fullPin);
      } else {
        setError('يرجى إدخال رمز المرور المكون من 4 أرقام.');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullPin = digits.join('');
    if (fullPin.length < 4) {
      setError('يرجى إدخال رمز المرور المكون من 4 أرقام.');
      return;
    }
    tryUnlock(fullPin);
  };

  return (
    <div className="min-h-screen bg-[#101010] text-white flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[430px] relative overflow-hidden rounded-[18px] border border-[rgba(198,164,91,0.38)] bg-gradient-to-br from-[#181818] to-[#121212] p-6 sm:p-8 shadow-[0_22px_50px_rgba(0,0,0,0.65)]">
        <div
          className="absolute top-0 right-0 left-0 h-[3px]"
          style={{
            background:
              'linear-gradient(90deg, transparent, #C6A45B, #dfb968, #C6A45B, transparent)',
          }}
        />

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-[14px] bg-[#101010] border border-[rgba(198,164,91,0.38)] flex items-center justify-center mb-3.5">
            <BrandLogo size={44} />
          </div>
          <h1 className="text-xl font-extrabold text-white">
            BLACK <span className="text-[#C6A45B]">GYM 1</span>
          </h1>
          <p className="text-sm font-semibold text-[#dfb968] mt-1">
            لوحة المدرب — كابتن حمزة
          </p>
        </div>

        <div className="rounded-[12px] bg-[#171717] border border-[rgba(255,255,255,0.08)] p-4 mb-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5 text-[#dfb968]" />
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-white">منطقة محمية للمدرب</div>
            <div className="text-xs text-[#b3b3b3]">أدخل رمز المرور المكون من 4 أرقام للمتابعة</div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-4 gap-3 mb-4" dir="ltr">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus={idx === 0}
                aria-label={`الرقم ${idx + 1} من رمز المرور`}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-full h-14 text-center text-2xl font-extrabold rounded-[11px] bg-[#141414] border border-[rgba(198,164,91,0.32)] text-[#dfb968] outline-none transition-all focus:border-[#dfb968] focus:ring-3 focus:ring-[rgba(198,164,91,0.16)] tabular-nums"
              />
            ))}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 px-3.5 py-2.5 rounded-[9px] bg-[rgba(224,90,90,0.13)] border border-[rgba(224,90,90,0.42)] text-[#ff9e9e] text-xs font-semibold text-center"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] bg-gradient-to-br from-[#dfb968] to-[#C6A45B] hover:brightness-105 text-[#101010] rounded-[11px] px-5 py-3 text-[0.96rem] font-extrabold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5" />
            فتح لوحة المدرب
          </button>
        </form>
      </div>

      <footer className="mt-6 text-center text-[0.82rem] font-light text-[#808080]">
        اعداد كرار مجيد
      </footer>
    </div>
  );
};
