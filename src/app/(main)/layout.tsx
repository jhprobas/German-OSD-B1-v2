import { Shell } from "@/components/Shell";
import { Hilfe } from "@/components/Hilfe";
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}<Hilfe /></Shell>;
}
