"use client";

import { FlowerPetals } from "@/components/animations/FlowerPetals";
import { useExperience } from "@/components/providers/ExperienceProvider";

/** Gentle petals after the invitation opens, plus a burst on open / celebration. */
export function AmbientPetals() {
  const { introDone, burstKey } = useExperience();
  return <FlowerPetals active={introDone} count={10} burst={burstKey > 0 ? 26 : 0} burstKey={burstKey} />;
}
