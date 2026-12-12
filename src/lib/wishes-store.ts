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
 * Storage abstraction for the guestbook. The demo implementation keeps wishes
 * in the guest's own browser. To store wishes permanently, implement this
 * interface with Supabase (see README → "Guestbook: moving to Supabase") and
 * return it from `getWishesStore()`.
 */
export interface WishesStore {
  readonly kind: "demo-local" | "remote";
  /** Shown to guests so they know where wishes are stored. */
  readonly description: string;
  list(): Promise<Wish[]>;
  add(wish: NewWish): Promise<Wish>;
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export class LocalStorageWishesStore implements WishesStore {
  readonly kind = "demo-local" as const;
  readonly description = "Demo mode: wishes are saved only in this browser and are not visible to the couple or other guests.";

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

export function getWishesStore(): WishesStore {
  // Future: if (process.env.NEXT_PUBLIC_WISHES_BACKEND === "supabase") return new SupabaseWishesStore(...)
  return new LocalStorageWishesStore();
}
