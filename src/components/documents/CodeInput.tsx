"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";

interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  length?: number;
}

/**
 * Segmented one-time-code field for light surfaces: auto-advance, backspace and arrow navigation, paste or OTP
 * autofill of the full code. Calls onComplete once every digit is filled.
 */
export function CodeInput({ value, onChange, onComplete, disabled = false, invalid = false, length = 6 }: CodeInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const commit = (next: string) => {
    const v = next.slice(0, length);
    onChange(v);
    if (v.length === length && /^\d+$/.test(v)) onComplete?.(v);
  };

  const setDigit = (i: number, d: string) => {
    const next = digits.slice();
    next[i] = d;
    commit(next.join(""));
  };

  const onInput = (i: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (clean.length > 1) {
      commit(clean);
      refs.current[Math.min(clean.length, length) - 1]?.focus();
      return;
    }
    setDigit(i, clean);
    if (clean && i < length - 1) refs.current[i + 1]?.focus();
  };

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      refs.current[i - 1]?.focus();
      setDigit(i - 1, "");
    } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    else if (e.key === "ArrowRight" && i < length - 1) refs.current[i + 1]?.focus();
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    commit(pasted);
    refs.current[Math.max(Math.min(pasted.length, length) - 1, 0)]?.focus();
  };

  return (
    <div role="group" aria-label={`${length}-digit verification code`} className={`flex items-center gap-1.5 min-[400px]:gap-2 sm:gap-2.5 ${invalid ? "otp-shake" : ""}`}>
      {digits.map((d, i) => (
        <span key={i} className="contents">
          {i === length / 2 ? <span aria-hidden className="mx-0.5 h-px w-3 shrink-0 bg-brand-obsidian/20 sm:mx-1" /> : null}
          <input
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-otp-digit={i}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${i + 1} of ${length}`}
            aria-invalid={invalid || undefined}
            maxLength={i === 0 ? length : 1}
            value={d}
            disabled={disabled}
            onChange={(e) => onInput(i, e.target.value)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onPaste={onPaste}
            onFocus={(e) => e.target.select()}
            className={`font-brand-ui h-14 w-0 min-w-0 flex-1 rounded-2xl bg-brand-white text-center text-[1.5rem] text-brand-obsidian caret-brand-forest outline-none ring-1 ring-inset transition-[box-shadow,background-color] duration-300 focus:bg-brand-white focus:shadow-[0_0_0_4px_rgba(112,187,165,0.22)] focus:ring-brand-forest disabled:opacity-50 sm:h-16 sm:text-[1.75rem] ${
              invalid ? "ring-[#c0533f]/70" : d ? "ring-brand-forest/40" : "ring-brand-obsidian/12"
            }`}
          />
        </span>
      ))}
    </div>
  );
}
