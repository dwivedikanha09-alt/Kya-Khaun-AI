interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 38, className = '' }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="kkSpiceGrad" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffb020" />
          <stop offset="52%" stopColor="#ff7a3d" />
          <stop offset="100%" stopColor="#ff4d2e" />
        </linearGradient>
        <linearGradient id="kkSteamGrad" x1="22" y1="8" x2="44" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffddb1" />
          <stop offset="100%" stopColor="#ffb020" />
        </linearGradient>
      </defs>

      {/* Deep plum rounded squircle badge */}
      <rect x="2" y="2" width="60" height="60" rx="18" fill="#201828" />
      <rect x="3.5" y="3.5" width="57" height="57" rx="16.5" stroke="url(#kkSpiceGrad)" strokeWidth="1.5" strokeOpacity="0.45" />

      {/* Steam swirl shaped like a playful "?" (Kya Khaun / Kya Banau) */}
      <path
        d="M25.5 19.5C25.5 14.8 29.2 12 33.4 12C37.6 12 40.6 14.5 40.6 18.1C40.6 21.8 36.8 23.4 33.8 25.2C32.4 26 32 27.1 32 28.8"
        stroke="url(#kkSteamGrad)"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      {/* Glowing saffron dot of the "?" turned into an AI spark diamond */}
      <path
        d="M32 31.2L33.4 33.6L35.8 35L33.4 36.4L32 38.8L30.6 36.4L28.2 35L30.6 33.6L32 31.2Z"
        fill="#fdaf1e"
      />

      {/* Side sparkle accent */}
      <path
        d="M47 13L48 15.6L50.6 16.6L48 17.6L47 20.2L46 17.6L43.4 16.6L46 15.6L47 13Z"
        fill="#ff7a3d"
      />

      {/* Indian Kadai / Handi Bowl with curved brass ears */}
      <path
        d="M12.5 39.5C9.5 39.5 9 42.5 11 44.5C12.3 45.8 14.2 46 15.8 45.6"
        stroke="#ffb020"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M51.5 39.5C54.5 39.5 55 42.5 53 44.5C51.7 45.8 49.8 46 48.2 45.6"
        stroke="#ffb020"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Bowl body */}
      <path
        d="M15 41H49C49 49.8 41.6 55.5 32 55.5C22.4 55.5 15 49.8 15 41Z"
        fill="url(#kkSpiceGrad)"
      />
      {/* Glossy rim highlight */}
      <rect x="13" y="38.5" width="38" height="4.2" rx="2.1" fill="#ffdbcd" />
      {/* Subtle flame lick underneath */}
      <path
        d="M27.5 56.5C28.5 58.6 35.5 58.6 36.5 56.5"
        stroke="#fdaf1e"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
