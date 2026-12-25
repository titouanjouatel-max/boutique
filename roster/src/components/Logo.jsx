import { cn } from "@/lib/utils";

/** Même dessin que public/logo.svg (icône de l'onglet), aux couleurs du thème. */
export default function Logo({ className }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("w-8 h-8 shrink-0", className)}>
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <g className="fill-primary-foreground">
        <circle cx="19" cy="18" r="4.5" />
        <circle cx="19" cy="32" r="4.5" />
        <circle cx="19" cy="46" r="4.5" />
      </g>
      <g
        fill="none"
        className="stroke-primary-foreground"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M31 18h7a7 7 0 0 1 0 14h-7" />
        <path d="M36 32.5L46 46" />
      </g>
    </svg>
  );
}
