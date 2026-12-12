import type { MediaKind } from "@/types/upload";

export type ItemStatus = "ready" | "duplicate" | "queued" | "preparing" | "uploading" | "verifying" | "done" | "error";

export interface UploadItem {
  id: string;
  file: File;
  kind: MediaKind;
  mime: string;
  previewUrl?: string;
  status: ItemStatus;
  uploadedBytes: number;
  error?: string;
  fingerprint: string;
}
