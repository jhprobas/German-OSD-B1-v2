import Link from "next/link";
import { Icon } from "./Icon";

type BtnProps = { href?: string; onClick?: () => void; children: React.ReactNode; className?: string; disabled?: boolean; type?: "button" | "submit"; "aria-label"?: string };
const base = "inline-flex items-center justify-center gap-2.5 rounded-[14px] px-5 text-[15px] font-semibold transition-colors disabled:opacity-40";
export function Primary({ href, onClick, children, className = "", disabled, ...rest }: BtnProps) {
  const cls = `${base} min-h-[52px] bg-ink text-paper hover:opacity-90 ${className}`;
  return href ? <Link href={href} className={cls} {...rest}>{children}</Link> : <button type="button" onClick={onClick} disabled={disabled} className={cls} {...rest}>{children}</button>;
}
export function Secondary({ href, onClick, children, className = "", disabled, ...rest }: BtnProps) {
  const cls = `${base} min-h-12 border border-ink bg-card text-ink hover:bg-fog ${className}`;
  return href ? <Link href={href} className={cls} {...rest}>{children}</Link> : <button type="button" onClick={onClick} disabled={disabled} className={cls} {...rest}>{children}</button>;
}
export function Bar({ value, pass, h = 8, label }: { value: number; pass?: number; h?: number; label?: string }) {
  return (
    <div className="relative rounded-full bg-fog" style={{ height: h }} role="img" aria-label={label ?? `${Math.round(value)} %`}>
      <div className="rounded-full bg-ink" style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: h }} />
      {pass != null && <div className="absolute bg-ink" style={{ left: `${pass}%`, top: -4, width: 2, height: h + 8 }} />}
    </div>
  );
}
export function Segments({ n, of = 4, h = 6 }: { n: number; of?: number; h?: number }) {
  return <div className="flex gap-1" aria-hidden="true">{Array.from({ length: of }, (_, i) => <span key={i} className={`flex-1 rounded-full ${i < n ? "bg-ink" : "bg-fog"}`} style={{ height: h }} />)}</div>;
}
export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-[20px] border border-line p-4 md:p-6 ${className}`}>{children}</section>;
}
export function FocusBar({ close, title, sub, right }: { close: string; title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex h-[60px] flex-none items-center gap-3 border-b border-line bg-paper px-4 md:px-6">
      <Link href={close} aria-label="Beenden. Dein Fortschritt ist gespeichert." className="flex size-11 flex-none items-center justify-center rounded-full border border-line hover:bg-fog"><Icon name="close" size={18} /></Link>
      <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-semibold">{title}</div>{sub && <div className="truncate text-xs text-mute">{sub}</div>}</div>
      {right}
    </header>
  );
}
export function Skeleton({ h = 200 }: { h?: number }) {
  return <div className="animate-pulse rounded-[20px] bg-fog" style={{ height: h }} aria-hidden="true" />;
}
