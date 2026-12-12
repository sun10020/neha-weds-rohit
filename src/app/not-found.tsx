import { Home } from "lucide-react";
import { FloralCorner } from "@/components/illustrations/FloralCorner";
import { OrnamentDivider } from "@/components/illustrations/OrnamentDivider";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main id="main" className="relative grid min-h-dvh place-items-center overflow-hidden px-6 text-center">
      <FloralCorner corner="top-left" className="absolute -left-6 -top-6 w-44 sm:w-64" />
      <FloralCorner corner="bottom-right" className="absolute -bottom-6 -right-6 w-44 sm:w-64" />
      <div>
        <p className="font-script text-7xl text-gold-dark">Oops</p>
        <h1 className="mt-2 text-4xl font-medium sm:text-5xl">This page wandered off</h1>
        <OrnamentDivider className="mt-4" />
        <p className="mx-auto mt-4 max-w-md font-serif text-xl italic text-ink-soft">
          Like a baraati lost in the dance — let&apos;s get you back to the celebrations.
        </p>
        <ButtonLink href="/" variant="primary" size="lg" className="mt-8" icon={<Home className="size-5" aria-hidden />}>
          Back to the invitation
        </ButtonLink>
      </div>
    </main>
  );
}
