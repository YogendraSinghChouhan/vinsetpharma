import type { HeroSlideFocus } from "./constants";

export const SLIDE_DISPLAY_DURATION_MS = 5000;
export const SLIDE_CROSSFADE_DURATION_MS = 1100;
export const RESUME_AFTER_INTERACTION_MS = 3000;

export interface SlideDecisionInput {
  currentIndex: number;
  slideCount: number;
  loadedIndices: readonly number[];
  failedIndices: readonly number[];
  isPaused: boolean;
  isHidden: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Pure decision function determining whether the slideshow should advance
 * and which slide index should be shown next.
 *
 * Rules:
 * - Returns null when only 1 or 0 slides exist (no rotation).
 * - Returns null when paused, tab hidden, hero off-screen, or prefers-reduced-motion is active.
 * - Checks candidate slides in order starting from currentIndex + 1.
 * - Skips failed slides automatically.
 * - Waits (returns null) if the immediately next eligible slide is not yet loaded and decoded.
 */
export function computeNextSlideIndex(
  input: SlideDecisionInput,
): number | null {
  const candidate = getNextSlideToPrepare(input);
  return candidate !== null && input.loadedIndices.includes(candidate)
    ? candidate
    : null;
}

/**
 * Returns CSS transform-origin coordinate matching focus alignment.
 */
export function getSlideTransformOrigin(focus: HeroSlideFocus): string {
  switch (focus) {
    case "left":
      return "0% 50%";
    case "right":
      return "100% 50%";
    default:
      return "50% 50%";
  }
}

/** Chooses the next eligible image without requiring it to be loaded yet. */
export function getNextSlideToPrepare({
  currentIndex,
  slideCount,
  failedIndices,
  isPaused,
  isHidden,
  prefersReducedMotion,
}: Omit<SlideDecisionInput, "loadedIndices">): number | null {
  if (slideCount <= 1 || isPaused || isHidden || prefersReducedMotion)
    return null;
  for (let offset = 1; offset < slideCount; offset++) {
    const candidate = (currentIndex + offset) % slideCount;
    if (!failedIndices.includes(candidate)) return candidate;
  }
  return null;
}
