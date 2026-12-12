"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { wedding } from "@/config/wedding";
import { getShareableUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import { openExternal, whatsAppShareUrl } from "@/lib/whatsapp";
import { useT } from "@/i18n/client";
import { T } from "@/i18n/T";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

interface ShareInvitationProps {
  className?: string;
  tone?: "default" | "light";
  compact?: boolean;
}

const noopSubscribe = () => () => {};
const canShareSnapshot = () => typeof navigator.share === "function";
const serverSnapshot = () => false;

/** Share the public invitation URL via WhatsApp, the native share sheet, or clipboard. */
export function ShareInvitation({ className, tone = "default", compact = false }: ShareInvitationProps) {
  const canNativeShare = useSyncExternalStore(noopSubscribe, canShareSnapshot, serverSnapshot);
  const [copied, setCopied] = useState(false);
  const t = useT();

  const shareWhatsApp = () => {
    openExternal(whatsAppShareUrl(`${t(wedding.whatsapp.shareMessage)}\n${getShareableUrl()}`));
  };

  const shareNative = async () => {
    try {
      await navigator.share({
        title: wedding.seo.title,
        text: t(wedding.whatsapp.shareMessage),
        url: getShareableUrl(),
      });
    } catch {
      /* user dismissed the share sheet */
    }
  };

  const copyLink = async () => {
    const url = getShareableUrl();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt(t("Copy this link:"), url);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-3", className)}>
      <Button variant="whatsapp" onClick={shareWhatsApp} icon={<WhatsAppIcon className="size-5" />}>
        <T>Share Wedding Invitation</T>
      </Button>
      {!compact && canNativeShare && (
        <Button variant={tone === "light" ? "light" : "outline"} onClick={shareNative} icon={<Share2 className="size-4" aria-hidden />}>
          <T>More options</T>
        </Button>
      )}
      {!compact && (
        <Button
          variant={tone === "light" ? "light" : "outline"}
          onClick={copyLink}
          icon={copied ? <Check className="size-4" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
          aria-live="polite"
        >
          <T>{copied ? "Link copied" : "Copy link"}</T>
        </Button>
      )}
    </div>
  );
}
