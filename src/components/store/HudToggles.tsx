"use client";
import { useUi } from "@/lib/store/ui";

const cls =
  "inline-flex min-h-11 items-center gap-2 font-mono text-[0.75rem] tracking-[0.08em] uppercase text-steel hover:text-bone transition-colors duration-150";

export function HudToggles() {
  const { hud, sound, toggleHud, toggleSound } = useUi();
  return (
    <div className="flex gap-6">
      <button type="button" aria-pressed={hud} onClick={toggleHud} className={cls}>
        HUD <span className={hud ? "text-bone" : undefined}>{hud ? "On" : "Off"}</span>
      </button>
      <button type="button" aria-pressed={sound} onClick={toggleSound} className={cls}>
        Shutter sound <span className={sound ? "text-bone" : undefined}>{sound ? "On" : "Off"}</span>
      </button>
    </div>
  );
}
