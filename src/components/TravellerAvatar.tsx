import type { Traveller } from "../types";

const PALETTE_SIZE = 4;

/** Color token of a traveller, by their position in trip.json. */
export function travellerColor(index: number): string {
  return `var(--traveller-${(Math.max(0, index) % PALETTE_SIZE) + 1})`;
}

interface TravellerAvatarProps {
  traveller: Traveller;
  index: number;
  className?: string;
  /** Show the initial. Small split dots leave it out. */
  initial?: boolean;
}

export function TravellerAvatar({
  traveller,
  index,
  className = "dot-avatar",
  initial = true,
}: TravellerAvatarProps) {
  return (
    <span
      className={className}
      style={{ background: travellerColor(index) }}
      title={traveller.name}
      aria-label={traveller.name}
      role="img"
    >
      {initial ? <span aria-hidden="true">{traveller.name.charAt(0)}</span> : null}
    </span>
  );
}
