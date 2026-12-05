export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="url(#fss-logo-g)" />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="var(--logo-fg)" strokeWidth="2" />
      <path d="M16 11.2l3.3 2.4-1.3 3.9h-4l-1.3-3.9z" fill="var(--logo-fg)" />
      <defs>
        <linearGradient id="fss-logo-g" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0" style={{ stopColor: "var(--logo-a)" }} />
          <stop offset="1" style={{ stopColor: "var(--logo-b)" }} />
        </linearGradient>
      </defs>
    </svg>
  );
}
