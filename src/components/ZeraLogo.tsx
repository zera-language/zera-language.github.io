export function ZeraLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="2.5" />
      <path d="M16 18H48L44 26H28L48 46H16L20 38H36L16 18Z" fill="var(--accent)" />
      <path d="M16 46L34 28" stroke="var(--link)" strokeWidth="3.5" strokeLinecap="square" />
    </svg>
  );
}
