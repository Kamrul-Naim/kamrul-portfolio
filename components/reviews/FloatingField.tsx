"use client";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type Common = { id: string; label: string; error?: string; hint?: string };

const box =
  "peer block w-full rounded-2xl border border-white/10 bg-white/[0.035] px-4 pb-2.5 pt-6 text-[15px] text-white outline-none transition placeholder:text-transparent " +
  "hover:border-white/20 focus-visible:outline-none focus:border-amber-300/60 focus:bg-white/[0.06] focus:ring-4 focus:ring-amber-300/10 " +
  "aria-[invalid=true]:border-rose-400/70 aria-[invalid=true]:focus:ring-rose-400/10";

// the label sits inside the field like a placeholder, then floats up on focus or once there is a value
const labelCls =
  "pointer-events-none absolute left-4 top-[1.05rem] origin-left text-[15px] text-white/45 transition-all duration-200 ease-out " +
  "peer-focus:top-2 peer-focus:text-xs peer-focus:text-amber-200 " +
  "peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-white/55";

function Help({ id, error, hint, right }: { id: string; error?: string; hint?: string; right?: React.ReactNode }) {
  if (!error && !hint && !right) return null;
  return (
    <div className="mt-1.5 flex items-start justify-between gap-3 px-1 text-xs">
      <p id={`${id}-help`} className={error ? "text-rose-300" : "text-white/40"}>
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
          className={`${box} min-h-40 resize-y leading-relaxed`}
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
        right={
          <span className={`shrink-0 tabular-nums ${count > max * 0.9 ? "text-amber-200" : "text-white/35"}`}>
            {count}/{max}
          </span>
        }
      />
    </div>
  );
}
