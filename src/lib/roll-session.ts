// The customer's drop session: a random ID kept in this browser. It ties the editions a
// visitor rolled to that visitor, so only they can claim them. There are no accounts.
import { useEffect, useState } from "react";

import { resetLocalStore } from "./air10k/local-store";

const SESSION_KEY = "air10k.session";
const OWNER_LINKS_KEY = "air10k.ownerLinks";
const DEMO_USER_KEY = "air10k.demoUser";

export interface DemoUser {
  name: string;
  email: string;
}

export const DEFAULT_DEMO_USER: DemoUser = {
  name: "Alex Mercer",
  email: "alex@air10k.demo",
};

function readSessionId(): string {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

/**
 * DEMO RESET — for testing or presenting live. Gives this browser a fresh, empty session
 * by dropping the stored session ID. Not wired to any button: open the browser
 * console and run `air10kResetRollSession()`, then reload. Editions rolled in the old
 * session stay in the archive but no longer appear under "My editions".
 */
export function signOutDemoSession(): void {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(OWNER_LINKS_KEY);
  localStorage.removeItem(DEMO_USER_KEY);
  window.dispatchEvent(new Event("air10k:session"));
  window.dispatchEvent(new Event("air10k:owner-keys"));
  window.dispatchEvent(new Event("air10k:demo-user"));
}

export function resetRollSession(): void {
  signOutDemoSession();
  resetLocalStore();
}

declare global {
  interface Window {
    air10kResetRollSession?: () => void;
  }
}

/** The session ID, or null until the page has loaded in the browser. */
export function useRollSession(): string | null {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const sync = () => setId(readSessionId());
    sync();
    window.air10kResetRollSession = resetRollSession;
    window.addEventListener("air10k:session", sync);
    return () => window.removeEventListener("air10k:session", sync);
  }, []);
  return id;
}

function readOwnerKeys(): Record<string, string> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(OWNER_LINKS_KEY) ?? "{}");
    if (parsed && typeof parsed === "object") return parsed as Record<string, string>;
  } catch {
    // ignore unreadable storage
  }
  return {};
}

/** Owner keys this browser was shown, by edition number. Lost keys cannot be recovered. */
export function rememberOwnerKey(editionNumber: number, key: string): void {
  const keys = readOwnerKeys();
  keys[String(editionNumber)] = key;
  localStorage.setItem(OWNER_LINKS_KEY, JSON.stringify(keys));
  window.dispatchEvent(new Event("air10k:owner-keys"));
}

export function forgetOwnerKey(editionNumber: number): void {
  const keys = readOwnerKeys();
  delete keys[String(editionNumber)];
  localStorage.setItem(OWNER_LINKS_KEY, JSON.stringify(keys));
  window.dispatchEvent(new Event("air10k:owner-keys"));
}

export function useOwnerKeys(): Record<string, string> {
  const [keys, setKeys] = useState<Record<string, string>>({});
  useEffect(() => {
    const sync = () => setKeys(readOwnerKeys());
    sync();
    window.addEventListener("air10k:owner-keys", sync);
    return () => window.removeEventListener("air10k:owner-keys", sync);
  }, []);
  return keys;
}

function readDemoUser(): DemoUser {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoUser>;
      if (parsed && typeof parsed.name === "string" && typeof parsed.email === "string") {
        return { name: parsed.name, email: parsed.email };
      }
    }
  } catch {
    // ignore unreadable storage
  }
  return DEFAULT_DEMO_USER;
}

export function saveDemoUser(user: DemoUser): void {
  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("air10k:demo-user"));
}

export function useDemoUser(): DemoUser {
  const [user, setUser] = useState<DemoUser>(DEFAULT_DEMO_USER);
  useEffect(() => {
    const sync = () => setUser(readDemoUser());
    sync();
    window.addEventListener("air10k:demo-user", sync);
    return () => window.removeEventListener("air10k:demo-user", sync);
  }, []);
  return user;
}
