"use client";

import { RotateCcw } from "lucide-react";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { Button, ButtonLink } from "@/components/ui/Button";

export default function GlobalSegmentError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <h1 className="text-4xl font-medium sm:text-5xl">Something went wrong</h1>
        <OrnamentDivider className="mt-4" />
        <p className="mx-auto mt-4 max-w-md font-serif text-xl italic text-ink-soft">
          A small hiccup on our side. Please try again — the celebrations will be right back.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button variant="primary" onClick={reset} icon={<RotateCcw className="size-4" aria-hidden />}>
            Try again
          </Button>
          <ButtonLink href="/" variant="outline">
            Go to the invitation
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
