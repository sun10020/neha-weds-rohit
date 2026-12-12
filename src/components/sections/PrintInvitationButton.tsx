"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function PrintInvitationButton() {
  return (
    <Button variant="gold" onClick={() => window.print()} icon={<Printer className="size-4" aria-hidden />}>
      Print / Save as PDF
    </Button>
  );
}
