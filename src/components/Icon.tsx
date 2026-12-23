const P: Record<string, React.ReactNode> = {
  heute: <><path d="M4 11l8-6 8 6v8H4z" /><path d="M10 19v-5h4v5" /></>,
  pfad: <><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5" /></>,
  pruef: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  bib: <><path d="M5 4h4v16H5zM10 4h4v16h-4z" /><path d="M15.5 4.5l3.5 1-3.5 14.5-3.5-1" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />, back: <path d="M15 5l-7 7 7 7" />, play: <path d="M8 5l11 7-11 7z" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></>, user: <><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  check: <path d="M5 12l5 5 9-10" />, x: <path d="M7 7l10 10M17 7L7 17" />, clock: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>, chev: <path d="M9 6l6 6-6 6" />, down: <path d="M6 9l6 6 6-6" />,
  flame: <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 3 2 0-2-1-4 0-6z" />,
  speaker: <><path d="M4 10v4h4l5 4V6L8 10z" /><path d="M16 9a4 4 0 0 1 0 6" /></>,
  pen: <><path d="M14.5 4.5l5 5L10 19l-5 1 1-5z" /><path d="M12.5 6.5l5 5" /></>,
  pause: <><path d="M8 5v14M16 5v14" /></>, back10: <><path d="M4 12a8 8 0 1 0 3-6.2" /><path d="M4 4v4h4" /></>,
  head: <><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4" height="6" rx="1" /><rect x="17" y="14" width="4" height="6" rx="1" /></>,
  card: <><rect x="3" y="6" width="14" height="14" rx="2" /><path d="M7 2h12a2 2 0 0 1 2 2v12" /></>,
};
export function Icon({ name, size = 20, className }: { name: keyof typeof P | string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {P[name]}
    </svg>
  );
}
