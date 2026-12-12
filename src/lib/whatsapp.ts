import { wedding } from "@/config/wedding";

export interface GreetingInput {
  guestName: string;
  relationship?: string;
  message: string;
}

export function buildGreetingMessage(
  { guestName, relationship, message }: GreetingInput,
  opts: { format?: string; bride?: string; groom?: string; fallbackGuest?: string } = {},
): string {
  const rel = relationship?.trim() ? ` (${relationship.trim()})` : "";
  return (opts.format ?? wedding.whatsapp.greetingFormat)
    .replaceAll("{bride}", opts.bride ?? wedding.bride.firstName)
    .replaceAll("{groom}", opts.groom ?? wedding.groom.firstName)
    .replaceAll("{guest}", guestName.trim() || opts.fallbackGuest || "Your guest")
    .replaceAll("{relationship}", rel)
    .replaceAll("{message}", message.trim());
}

/** Official click-to-chat link: https://wa.me/<number>?text=<encoded> */
export function whatsAppChatUrl(message: string, phoneNumber = wedding.whatsapp.phoneNumber): string {
  const digits = phoneNumber.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Share link without a recipient — WhatsApp lets the guest pick a chat. */
export function whatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function invitationShareText(url: string): string {
  return `${wedding.whatsapp.shareMessage}\n${url}`;
}

/** Opens a URL in a new tab; falls back to same-tab navigation if a popup blocker interferes. */
export function openExternal(url: string): void {
  const win = window.open(url, "_blank", "noopener,noreferrer");
  if (!win) window.location.href = url;
}
