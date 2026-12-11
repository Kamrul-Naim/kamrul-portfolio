"use client";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type Common = { id: string; label: string; error?: string; hint?: string };

// Colours come from the review page's CSS variables.
const box =
  "peer block w-full rounded-[14px] border border-(--line) bg-white px-4 pb-2.5 pt-[1.45rem] text-[15px] text-(--ink) outline-none transition " +
  "placeholder:text-transparent hover:border-(--line-strong) focus-visible:outline-none focus:border-(--pine) focus:ring-4 focus:ring-(--pine)/10 " +
  "aria-[invalid=true]:border-(--danger) aria-[invalid=true]:focus:ring-(--danger)/10";

// the label sits inside the field like a placeholder, then floats up on focus or once there is a value
const labelCls =
  "pointer-events-none absolute left-4 top-[0.95rem] origin-left text-[15px] text-(--muted) transition-all duration-200 ease-out " +
  "peer-focus:top-2 peer-focus:text-[11.5px] peer-focus:text-(--pine) " +
  "peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[11.5px]";

function Help({ id, error, hint, right }: { id: string; error?: string; hint?: string; right?: React.ReactNode }) {
  if (!error && !hint && !right) return null;
  return (
    <div className="mt-1.5 flex items-start justify-between gap-3 px-1 text-[12.5px] leading-snug">
      <p id={`${id}-help`} className={error ? "text-(--danger)" : "text-(--muted)"}>
        {error ?? hint}
      </p>
      {right}
    </div>
  );
}

export function FloatingInput({ id, label, error, hint, ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <div className="relative">
        <input
          id={id}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-help` : undefined}
          className={box}
          {...rest}
        />
        <label htmlFor={id} className={labelCls}>
          {label}
        </label>
      </div>
      <Help id={id} error={error} hint={hint} />
    </div>
  );
}

export function FloatingTextarea({
  id,
  label,
  error,
  hint,
  count,
  max,
  ...rest
}: Common & TextareaHTMLAttributes<HTMLTextAreaElement> & { count: number; max: number }) {
  return (
    <div>
      <div className="relative">
        <textarea
          id={id}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-help`}
          className={`${box} min-h-36 resize-y leading-relaxed`}
          {...rest}
        />
        <label htmlFor={id} className={labelCls}>
          {label}
        </label>
      </div>
      <Help
        id={id}
        error={error}
        hint={hint}
        right={<span className="shrink-0 tabular-nums text-(--muted)">{count}/{max}</span>}
      />
    </div>
  );
}
