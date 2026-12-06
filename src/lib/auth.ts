"use client";

import { useSyncExternalStore } from "react";

/*
 * Login dummy (belum ada backend). Dua akun berbagi SATU data pernikahan;
 * yang membedakan hanya siapa yang sedang login dan perannya.
 */

export type Role = "pria" | "wanita";

export type Account = {
  username: string;
  password: string;
  name: string;
  nickname: string;
  role: Role;
};

export const ROLE_LABEL: Record<Role, string> = {
  pria: "Calon Pengantin Pria",
  wanita: "Calon Pengantin Wanita",
};

export const ROLE_COLOR: Record<Role, string> = {
  pria: "midnight",
  wanita: "rosy",
};

export const ACCOUNTS: Account[] = [
  { username: "raka", password: "raka123", name: "Raka Pratama", nickname: "Raka", role: "pria" },
  { username: "nadia", password: "nadia123", name: "Nadia Putri", nickname: "Nadia", role: "wanita" },
];

export const WEDDING = {
  date: "2027-06-12",
  city: "Bandung",
};

export const partnerOf = (acc: Account) => ACCOUNTS.find((a) => a.role !== acc.role)!;

export const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const KEY = "wp-session";
const EVENT = "wp-session-change";

function read(): Account | null {
  try {
    const username = localStorage.getItem(KEY);
    return ACCOUNTS.find((a) => a.username === username) ?? null;
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

/** Akun yang sedang login. `undefined` = belum diketahui (render server / sebelum hydrate), `null` = belum login. */
export function useSession(): Account | null | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}

export function login(username: string, password: string): Account | null {
  const acc = ACCOUNTS.find((a) => a.username === username.trim().toLowerCase() && a.password === password);
  if (!acc) return null;
  localStorage.setItem(KEY, acc.username);
  window.dispatchEvent(new Event(EVENT));
  return acc;
}

export function logout() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}
