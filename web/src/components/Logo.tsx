import { cn } from '@/lib/utils';
// Nour mark: a droplet - circle arc base with a curved top. Solid colour.
export function Logo({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="currentColor"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path d="M32 6 C 42 20, 50 28, 50 40 A18 18 0 1 1 14 40 C 14 28, 22 20, 32 6 Z" />
    </svg>
  );
}
