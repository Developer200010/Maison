import type { ReactNode } from "react";

/** Thin-stroke line icons, sized to the surrounding text (1em) and coloured with currentColor. */

interface IconProps {
  className?: string;
}

function Svg({ className = "", children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
      className={`inline-block size-[1.1em] shrink-0 align-[-0.15em] ${className}`}
    >
      {children}
    </svg>
  );
}

export function ImageIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.5 4.5h17v15h-17zM3.5 16l5-5 4 4 3-3 5 5" />
      <circle cx="15.5" cy="8.5" r="1.5" />
    </Svg>
  );
}

export function ExpandIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </Svg>
  );
}

export function CollapseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    </Svg>
  );
}

export function VideoIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.5 6h12v12h-12zM15.5 10.5l5-3v9l-5-3" />
    </Svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </Svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 12H5M11 6l-6 6 6 6" />
    </Svg>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m9 6 6 6-6 6" />
    </Svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </Svg>
  );
}

/** Viewfinder with a lens: "search by photo". */
export function CameraIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
      <circle cx="12" cy="12" r="3.25" />
    </Svg>
  );
}

export function UploadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 16V4M7 9l5-5 5 5M4 15v4h16v-4" />
    </Svg>
  );
}

export function SendIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 12h13M12 5l7 7-7 7" />
    </Svg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 6v12M15 6v12" />
    </Svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 5.5v13l10-6.5z" />
    </Svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.5 5.5h17v13h-17zM3.5 6l8.5 7 8.5-7" />
    </Svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="9" cy="8" r="3.25" />
      <path d="M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15.5 4.9a3.25 3.25 0 0 1 0 6.2M17.5 14.3c2 .7 3.5 2.6 3.5 5.2" />
    </Svg>
  );
}

export function SparkleIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.5l1.8 6.7 6.7 1.8-6.7 1.8L12 20.5l-1.8-6.7L3.5 12l6.7-1.8z" />
    </Svg>
  );
}

export function HangerIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10.25 5.75A1.75 1.75 0 1 1 12 7.5V9M12 9l-8.5 7.5h17z" />
    </Svg>
  );
}

export function TagIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.5 12.5V4h8.5l8.5 8.5-8 8z" />
      <circle cx="8" cy="8" r="1.25" />
    </Svg>
  );
}

/**
 * The AI stylist mark: a ring of coloured dots. The only colour in the UI chrome,
 * kept deliberately so the assistant is easy to find.
 */
export function AiIcon({ className = "" }: IconProps) {
  const colors = ["#ea4335", "#f9a825", "#fbbc04", "#34a853", "#00acc1", "#4285f4", "#7e57c2", "#e91e63"];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={`inline-block size-[1.25em] shrink-0 ${className}`}>
      {colors.map((fill, i) => {
        const a = (i / colors.length) * Math.PI * 2 - Math.PI / 2;
        const r = 1.35 + (i % 2) * 0.35;
        // Rounded so server and browser print identical numbers (no hydration mismatch).
        const at = (v: number) => Math.round(v * 100) / 100;
        return <circle key={fill} cx={at(12 + Math.cos(a) * 7.5)} cy={at(12 + Math.sin(a) * 7.5)} r={r} fill={fill} />;
      })}
    </svg>
  );
}

/** "Opens another site" arrow, used on affiliate buttons. */
export function ArrowUpRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 17 17 7M9 7h8v8" />
    </Svg>
  );
}
