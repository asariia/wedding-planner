"use client";

import { useState } from "react";

export default function AskList({ items }: { items: string[] }) {
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <div>
      {items.map((t) => (
        <label key={t} className="flex min-h-11 cursor-pointer items-start gap-2.5 border-t border-border py-2.5 text-sm">
          <input
            type="checkbox"
            checked={checked.includes(t)}
            onChange={() => setChecked((c) => (c.includes(t) ? c.filter((x) => x !== t) : [...c, t]))}
            className="mt-0.5 size-5 shrink-0 accent-blush-deep"
          />
          <span className={checked.includes(t) ? "text-ink-light line-through" : ""}>{t}</span>
        </label>
      ))}
    </div>
  );
}
