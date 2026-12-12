"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { T } from "@/i18n/T";

export function PrintInvitationButton() {
  return (
    <Button variant="gold" onClick={() => window.print()} icon={<Printer className="size-4" aria-hidden />}>
      <T>Print / Save as PDF</T>
    </Button>
  );
}
