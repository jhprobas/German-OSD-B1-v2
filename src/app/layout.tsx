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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body><SyncStarter /><WordTipProvider>{children}</WordTipProvider></body>
    </html>
  );
}
