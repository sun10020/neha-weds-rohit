import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import type { AdminFailureRecord, AdminUploadRecord } from "@/types/upload";
import { getAdminPassword, getAppSecret, getDriveEnv } from "@/lib/env";
import { DriveApiError, listFailures, listUploads } from "@/lib/google-drive";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/upload-security";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";

export const metadata: Metadata = {
  title: "Memories Admin",
  robots: { index: false, follow: false },
};

async function AdminGate() {
  // Session expiry checks read the clock — render strictly at request time.
  await connection();
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!isValidAdminSession(token)) {
    return <AdminLogin configured={Boolean(getAdminPassword() && getAppSecret())} />;
  }

  const { config } = getDriveEnv();
  let records: AdminUploadRecord[] = [];
  let failures: AdminFailureRecord[] = [];
  let error: string | null = null;
  if (config) {
    try {
      [records, failures] = await Promise.all([listUploads(config), listFailures(config)]);
    } catch (err) {
      error =
        err instanceof DriveApiError ? `Google Drive error: ${err.message}` : "Couldn't load uploads from Google Drive. Please refresh.";
    }
  }
  return <AdminDashboard records={records} failures={failures} error={error} driveConfigured={Boolean(config)} />;
}

export default function AdminMemoriesPage() {
  return (
    <main id="main" className="min-h-dvh px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 text-center">
          <Link href="/" className="font-script text-4xl text-ink-dark">
            Back to the wedding
          </Link>
          <h1 className="mt-4 text-4xl font-medium sm:text-5xl">Memories Admin</h1>
          <OrnamentDivider className="mt-4" />
        </header>
        <Suspense fallback={<div className="paper mx-auto h-64 max-w-md animate-pulse rounded-[2rem]" aria-busy="true" />}>
          <AdminGate />
        </Suspense>
      </div>
    </main>
  );
}
