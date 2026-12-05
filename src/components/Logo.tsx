export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="url(#g)" />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="#0b1210" strokeWidth="2" />
      <path d="M16 11.2l3.3 2.4-1.3 3.9h-4l-1.3-3.9z" fill="#0b1210" />
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0" stopColor="#5ef0a0" />
          <stop offset="1" stopColor="#1fb874" />
        </linearGradient>
      </defs>
    </svg>
  );
}
