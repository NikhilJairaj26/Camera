import { ApertureTransition } from "@/components/motion/ApertureTransition";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ViewfinderHUD } from "@/components/motion/ViewfinderHUD";
import { CompareTray } from "@/components/store/CompareTray";
import { Footer } from "@/components/store/Footer";
import { Nav } from "@/components/store/Nav";
import { WhatsAppButton } from "@/components/store/WhatsAppButton";
import { repo } from "@/lib/repo";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const settings = await repo.settings.getSettings();
  return (
    <>
      <a
        href="#main"
        className="fixed top-2 left-2 z-[110] -translate-y-20 bg-bone px-4 py-3 font-mono text-[0.75rem] tracking-[0.08em] text-ink uppercase focus:translate-y-0"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <CompareTray />
      <WhatsAppButton number={settings.whatsapp} />
      <ViewfinderHUD />
      <ApertureTransition />
    </>
  );
}
