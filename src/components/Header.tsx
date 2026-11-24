import type { Traveller } from "../types";
import { TravellerAvatar } from "./TravellerAvatar";

interface HeaderProps {
  tripName: string;
  travellers: Traveller[];
  /** e.g. "Departs in 200 days" */
  countdownLabel: string;
}

export function Header({ tripName, travellers, countdownLabel }: HeaderProps) {
  return (
    <header className="bar">
      <div className="wrap">
        <div className="brand">
          <Logo />
          Voyage
        </div>
        <div className="trip-name">{tripName}</div>
        <div className="spacer" />
        <div className="pill">
          <span className="dot" aria-hidden="true" />
          <span>{countdownLabel}</span>
        </div>
        <ul className="avatars" aria-label="Travellers">
          {travellers.map((t, i) => (
            <li key={t.id}>
              <TravellerAvatar traveller={t} index={i} className="avatar" />
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--pass-bg)" />
      <path
        d="M6 19c3 0 3-2 5-2s2 2 5 2 3-2 5-2 2 2 5 2"
        stroke="var(--signal)"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M10 15l6-8 6 8z" fill="var(--pass-ink)" />
      <path
        d="M6 24c3 0 3-2 5-2s2 2 5 2 3-2 5-2 2 2 5 2"
        stroke="var(--sea-faint)"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
