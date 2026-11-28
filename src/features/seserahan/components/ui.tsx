"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

// ---------- Sheet: bottom sheet di mobile, panel kanan di desktop ----------

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    panel.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 bg-ink/30 backdrop-blur-[2px] animate-[fade_.15s_ease-out]"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col rounded-t-[28px] bg-cream shadow-2xl outline-none animate-[sheet-up_.22s_ease-out]
          md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[460px] md:rounded-none md:rounded-l-[28px] md:animate-[sheet-left_.22s_ease-out]"
      >
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-ink/15 md:hidden" aria-hidden />
        <header className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 md:px-6 md:pt-6">
          <div className="min-w-0">
            <h2 id={titleId} className="font-serif text-2xl leading-tight md:text-3xl">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-lg transition hover:bg-ink hover:text-cream"
            aria-label="Tutup"
          >
            ×
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 pb-6 md:px-6">{children}</div>
        {footer && (
          <footer className="border-t border-ink/5 bg-cream px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))] md:px-6">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}

// ---------- Form bits ----------

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium tracking-wide text-ink-soft uppercase">{label}</span>
      {children}
      {hint && <span className="text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "h-11 w-full rounded-2xl border border-ink/10 bg-white px-3.5 text-[15px] outline-none transition placeholder:text-ink-soft/60 focus:border-ink/40 focus:ring-4 focus:ring-lilac";

export function MoneyInput({
  value,
  onChange,
  placeholder = "0",
  id,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder?: string;
  id?: string;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-ink-soft">Rp</span>
      <input
        id={id}
        inputMode="numeric"
        className={inputCls + " pl-10 tabular-nums"}
        placeholder={placeholder}
        value={value === null ? "" : value.toLocaleString("id-ID")}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "");
          onChange(digits ? Number(digits) : null);
        }}
      />
    </div>
  );
}

export function Stepper({ value, onChange, min = 1 }: { value: number; onChange: (v: number) => void; min?: number }) {
  return (
    <div className="flex h-11 items-center rounded-2xl border border-ink/10 bg-white">
      <button type="button" aria-label="Kurangi" className="grid h-full w-11 place-items-center text-lg disabled:opacity-30" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <span className="min-w-8 flex-1 text-center tabular-nums">{value}</span>
      <button type="button" aria-label="Tambah" className="grid h-full w-11 place-items-center text-lg" onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-10 rounded-full border px-3.5 text-sm transition ${
            value === o.value ? "border-ink bg-ink text-cream" : "border-ink/10 bg-white hover:border-ink/30"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; hint?: ReactNode }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3 text-left"
    >
      <span className="min-w-0">
        <span className="block text-[15px]">{label}</span>
        {hint && <span className="block text-xs text-ink-soft">{hint}</span>}
      </span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-ink" : "bg-ink/15"}`}>
        <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
      </span>
    </button>
  );
}

// ---------- Display bits ----------

export function Pill({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${className}`}>
      {children}
    </span>
  );
}

export function Button({
  children,
  onClick,
  variant = "ghost",
  disabled,
  className = "",
  type = "button",
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "soft" | "danger";
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
  "aria-label"?: string;
}) {
  const v = {
    primary: "bg-ink text-cream hover:-translate-y-0.5 hover:shadow-lg",
    ghost: "border border-ink/10 bg-white hover:border-ink/30",
    soft: "bg-ink/5 hover:bg-ink/10",
    danger: "text-rose-700 hover:bg-rose-50",
  }[variant];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-medium transition disabled:pointer-events-none disabled:opacity-35 ${v} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

// ---------- Toast ----------

let toastMsg: { id: number; text: string } | null = null;
const toastListeners = new Set<() => void>();

export function toast(text: string) {
  toastMsg = { id: Date.now(), text };
  toastListeners.forEach((l) => l());
}

export function Toaster() {
  const msg = useSyncExternalStore(
    (l) => {
      toastListeners.add(l);
      return () => toastListeners.delete(l);
    },
    () => toastMsg,
    () => null,
  );
  const [hiddenId, setHiddenId] = useState<number | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setHiddenId(msg.id), 2400);
    return () => clearTimeout(t);
  }, [msg]);
  if (!msg || hiddenId === msg.id) return null;
  return (
    <div
      role="status"
      key={msg.id}
      className="fixed inset-x-0 bottom-24 z-[60] mx-auto w-fit max-w-[90vw] animate-[pop_.25s_ease-out] rounded-full bg-ink px-5 py-3 text-sm text-cream shadow-xl md:bottom-8"
    >
      {msg.text}
    </div>
  );
}
