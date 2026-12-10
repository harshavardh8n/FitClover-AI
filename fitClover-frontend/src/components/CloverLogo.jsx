import { cn } from '@/lib/utils';

export const CloverLogo = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={cn('size-5 text-primary', className)}
  >
    <circle cx="9" cy="8.5" r="4.2" fill="currentColor" opacity="0.95" />
    <circle cx="15" cy="8.5" r="4.2" fill="currentColor" opacity="0.75" />
    <circle cx="9" cy="14.5" r="4.2" fill="currentColor" opacity="0.75" />
    <circle cx="15" cy="14.5" r="4.2" fill="currentColor" opacity="0.95" />
    <path d="M12 15.5V21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
