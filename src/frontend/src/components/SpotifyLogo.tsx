interface SpotifyLogoProps {
  size?: number;
  className?: string;
}

export function SpotifyLogo({ size = 40, className = "" }: SpotifyLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Spotify logo"
    >
      <circle cx="50" cy="50" r="50" fill="#1DB954" />
      <path
        d="M22 38.5c15.5-4.6 34.2-3.5 47.5 4.2"
        stroke="white"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M25 51c12.8-3.8 28.2-2.9 39.2 3.5"
        stroke="white"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M28.5 63c9.8-2.9 21.5-2.2 30 2.6"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
