"use client";

import { Loader2, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function AdminLogin({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Login failed.");
        return;
      }
      setPassword("");
      router.refresh();
    } catch {
      setError("Network problem — please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="paper gold-frame mx-auto max-w-md rounded-[2rem] p-8 shadow-[var(--shadow-card)]" data-testid="admin-login">
      <LockKeyhole className="mx-auto size-10 text-gold-dark" aria-hidden />
      <h2 className="mt-4 text-center text-3xl font-medium">Couple&apos;s area</h2>
      <p className="mt-2 text-center text-sm text-ink-soft">Sign in to review the memories guests have shared.</p>
      {!configured ? (
        <p className="mt-6 rounded-2xl bg-rose/10 p-4 text-sm text-ink-dark" role="alert">
          Admin access isn&apos;t configured. Set <code>ADMIN_PASSWORD</code> (8+ characters) and <code>APP_SECRET</code> (32+ characters)
          in your environment variables.
        </p>
      ) : (
        <>
          <label htmlFor="admin-password" className="label mt-6">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            className="field"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={error ? "true" : "false"}
            required
          />
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" variant="primary" size="lg" className="mt-6 w-full" disabled={loading || !password}>
            {loading ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
            Sign in
          </Button>
        </>
      )}
    </form>
  );
}
