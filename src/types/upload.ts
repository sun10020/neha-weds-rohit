import type { EventId } from "./wedding";

export type UploadEventId = EventId | "other";
export type MediaKind = "photo" | "video";

/** How the upload portal operates in the current deployment. */
export type UploadMode = "drive" | "simulation" | "disabled";

export interface UploadPortalStatus {
  mode: UploadMode;
  requiresAccessCode: boolean;
  /** Human readable reasons when Drive is not configured (never secret values). */
  configIssues: string[];
}

export interface UploadSessionRequest {
  guestName: string;
  guestPhone?: string;
  event: UploadEventId;
  accessCode?: string;
  file: {
    name: string;
    size: number;
    type: string;
    lastModified?: number;
  };
}

export interface UploadSessionResponse {
  sessionUri: string;
  uploadToken: string;
  driveFileName: string;
  chunkSize: number;
}

/** Signed server-side; binds a resumable session to its expected Drive file. */
export interface UploadTokenPayload {
  v: 1;
  nonce: string;
  folderId: string;
  name: string;
  size: number;
  mime: string;
  guest: string;
  event: string;
}

export interface UploadCompleteRequest {
  uploadToken: string;
  fileId?: string;
}

export interface UploadCompleteResponse {
  ok: true;
  fileId: string;
  name: string;
  size: number;
}

export interface UploadFailureReport {
  guestName: string;
  event: UploadEventId;
  fileName: string;
  fileSize?: number;
  error: string;
  uploadToken?: string;
}

export interface ApiErrorBody {
  error: string;
  code?: string;
  retryAfterSeconds?: number;
}

export interface AdminUploadRecord {
  id: string;
  name: string;
  originalName: string;
  guestName: string;
  guestPhone?: string;
  event: UploadEventId;
  kind: MediaKind;
  mimeType: string;
  size: number;
  uploadedAt: string;
  webViewLink?: string;
}

export interface AdminFailureRecord {
  id: string;
  guestName: string;
  event: string;
  fileName: string;
  error: string;
  reportedAt: string;
}

export type RsvpAttendance = "yes" | "no" | "maybe";

export interface RsvpInput {
  name: string;
  phone?: string;
  attending: RsvpAttendance;
  guests: number;
  events: string[];
  dietary?: string;
  message?: string;
}

export interface RsvpRecord extends RsvpInput {
  id: string;
  submittedAt: string;
}

export interface WishRecord {
  id: string;
  name: string;
  relationship?: string;
  message: string;
  createdAt: string;
  hidden?: boolean;
}
