import type { Metadata, Viewport } from "next";
import "./globals.css";
import { WordTipProvider } from "@/components/Words";
import { SyncStarter } from "@/components/SyncStarter";

export const metadata: Metadata = {
  title: { default: "B1 Praxis", template: "%s · B1 Praxis" },
  description: "ÖSD Zertifikat B1: jeden Tag eine kurze Einheit, vier Stufen pro Modul, Probeprüfungen.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

// Applies the saved dark theme before first paint, so there is no flash.
const themeScript = `try{var s=JSON.parse(localStorage.getItem('b1praxis2')||'{}');if(s.state&&s.state.settings&&s.state.settings.dark)document.documentElement.dataset.theme='dark'}catch(e){}`;

// Browser page translation (e.g. Chrome "Translate to English") moves text into <font> tags behind React's back,
// which makes React crash with "removeChild"/"insertBefore" errors. These guards let the page keep working.
const translateGuard = `(function(){if(typeof Node!=='function')return;var r=Node.prototype.removeChild,i=Node.prototype.insertBefore;Node.prototype.removeChild=function(c){if(c.parentNode!==this){return c}return r.apply(this,arguments)};Node.prototype.insertBefore=function(n,ref){if(ref&&ref.parentNode!==this){return i.call(this,n,null)}return i.apply(this,arguments)}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: translateGuard + themeScript }} /></head>
      <body><SyncStarter /><WordTipProvider>{children}</WordTipProvider></body>
    </html>
  );
}
