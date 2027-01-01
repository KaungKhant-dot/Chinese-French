import { useId } from "react";
import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  active?: boolean;
}

/**
 * Multi-layered Duolingo / TikTok-style Fire Streak icon:
 * Vivid warm orange-red outer flame + bright golden-yellow inner core when active,
 * or cool neutral slate when streak === 0.
 */
export function StreakFlameIcon({ className, active = true }: IconProps) {
  const uid = useId();
  const outerId = `${uid}-flame-outer`;
  const innerId = `${uid}-flame-inner`;

  return (
    <svg
      viewBox="0 0 28 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d="M15.4 1.4C15.9 0.7 17 1 17.1 1.9C17.5 5.4 19.3 8.1 21.8 10.6C24.5 13.3 26.5 16.5 26.5 20.6C26.5 26.9 21.2 31 14.3 31C7.3 31 1.5 26.4 1.5 19.8C1.5 15.6 3.7 11.7 6.8 8.9C7.4 8.3 8.4 8.7 8.4 9.6C8.4 11.2 9.1 12.6 10.2 13.3C10 10.1 11.7 6.2 15.4 1.4Z"
        fill={active ? `url(#${outerId})` : "#CBD5E1"}
      />
      <path
        d="M14.6 14.2C15 13.6 15.9 13.8 16 14.5C16.3 16.5 17.5 18 18.8 19.5C19.9 20.8 20.6 22.3 20.6 24.1C20.6 27.6 17.8 30 14.2 30C10.6 30 7.7 27.5 7.7 24C7.7 21.6 9.2 19.5 11.3 17.8C12.5 16.8 13.7 15.6 14.6 14.2Z"
        fill={active ? `url(#${innerId})` : "#E2E8F0"}
      />
      {active && (
        <defs>
          <linearGradient
            id={outerId}
            x1="14"
            y1="1"
            x2="14"
            y2="31"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FF9500" />
            <stop offset="55%" stopColor="#FF5E00" />
            <stop offset="100%" stopColor="#EA2E00" />
          </linearGradient>
          <linearGradient
            id={innerId}
            x1="14.2"
            y1="13.8"
            x2="14.2"
            y2="30"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFF58A" />
            <stop offset="50%" stopColor="#FFD000" />
            <stop offset="100%" stopColor="#FF9900" />
          </linearGradient>
        </defs>
      )}
    </svg>
  );
}

/**
 * Tactile two-tone Golden XP Lightning Bolt icon.
 */
export function XpBoltIcon({ className }: { className?: string }) {
  const uid = useId();
  const boltId = `${uid}-xp-bolt`;

  return (
    <svg
      viewBox="0 0 26 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d="M14.8 1.5C15.5 0.5 17.1 1.1 16.9 2.3L15.3 11.2H22.2C23.3 11.2 23.9 12.5 23.2 13.4L11.2 28.5C10.5 29.5 8.9 28.9 9.1 27.7L10.7 18.8H3.8C2.7 18.8 2.1 17.5 2.8 16.6L14.8 1.5Z"
        fill={`url(#${boltId})`}
      />
      <path
        d="M15.2 4.3L6.2 16.4H11.9C12.7 16.4 13.3 17.1 13.1 17.9L11.9 24.7L19.8 13.6H14.1C13.3 13.6 12.7 12.9 12.9 12.1L15.2 4.3Z"
        fill="#FFE875"
        fillOpacity="0.65"
      />
      <defs>
        <linearGradient
          id={boltId}
          x1="13"
          y1="1"
          x2="13"
          y2="29"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFD000" />
          <stop offset="60%" stopColor="#FFA800" />
          <stop offset="100%" stopColor="#E67E00" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Minimalist Duolingo-style Turtle icon for 0.68x slow beginner pronunciation.
 */
export function SlowTurtleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path d="M12 6C7.8 6 4.5 9.1 4.5 13.2C4.5 14.2 5.3 15 6.3 15H17.7C18.7 15 19.5 14.2 19.5 13.2C19.5 9.1 16.2 6 12 6Z" />
      <path d="M19.3 12.5L21.2 11.3C21.8 10.9 22.5 11.4 22.4 12.1C22.3 13.1 21.5 14 20.4 14.2H19.3" />
      <path d="M7.5 15V18" />
      <path d="M15.8 15V18" />
      <path d="M4.6 13.8L2.8 14.6" />
      <path d="M9.5 10.5H14.5" />
    </svg>
  );
}
