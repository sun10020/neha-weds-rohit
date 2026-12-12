import { WISHES_STORAGE_KEY } from "@/lib/constants";

export interface Wish {
  id: string;
  name: string;
  relationship?: string;
  message: string;
  createdAt: string;
}

export type NewWish = Omit<Wish, "id" | "createdAt">;

/**
 * Storage abstraction for the guestbook.
 * - RemoteWishesStore: permanent and shared with everyone (stored in the couple's Google Drive via /api/wishes).
 * - LocalStorageWishesStore: demo fallback when Drive isn't configured — wishes stay in this browser only.
 * Another backend (e.g. Supabase) only needs to implement this interface.
 */
export interface WishesStore {
  readonly kind: "demo-local" | "remote";
  list(): Promise<Wish[]>;
  add(wish: NewWish): Promise<Wish>;
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export class LocalStorageWishesStore implements WishesStore {
  readonly kind = "demo-local" as const;

  async list(): Promise<Wish[]> {
    try {
      const raw = window.localStorage.getItem(WISHES_STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? (parsed as Wish[]) : [];
    } catch {
      return [];
    }
  }

  async add(input: NewWish): Promise<Wish> {
    const wish: Wish = { ...input, id: newId(), createdAt: new Date().toISOString() };
    const existing = await this.list();
    window.localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify([wish, ...existing].slice(0, 200)));
    return wish;
  }
}

export class RemoteWishesStore implements WishesStore {
  readonly kind = "remote" as const;

  constructor(private readonly initial: Wish[]) {}

  async list(): Promise<Wish[]> {
    return this.initial;
  }

  async add(input: NewWish): Promise<Wish> {
    const res = await fetch("/api/wishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = (await res.json().catch(() => ({}))) as { wish?: Wish; error?: string };
    if (!res.ok || !json.wish) throw new Error(json.error ?? "We couldn't save your wish. Please try again.");
    return json.wish;
  }
}

/** Uses the permanent guestbook when the server has it configured, otherwise the demo store. */
export async function resolveWishesStore(): Promise<WishesStore> {
  try {
    const res = await fetch("/api/wishes", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as { mode: "remote" | "demo"; wishes: Wish[] };
      if (json.mode === "remote") return new RemoteWishesStore(json.wishes);
    }
  } catch {
    /* offline or API unavailable — fall back to demo */
  }
  return new LocalStorageWishesStore();
}
