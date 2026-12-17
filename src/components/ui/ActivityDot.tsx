import type { Activity } from "@/lib/eventOptions";

const COLORS: Record<Activity, string> = {
  games: "bg-marker-games",
  crafts: "bg-marker-crafts",
  facePainting: "bg-marker-face",
  balloonAnimals: "bg-marker-balloons",
  scavengerHunt: "bg-marker-hunt",
};

/** The site's signature: each activity keeps the same marker colour everywhere it appears. */
export function ActivityDot({ activity, className = "" }: { activity: Activity; className?: string }) {
  return <span aria-hidden="true" className={`inline-block h-2 w-2 shrink-0 rounded-full ${COLORS[activity]} ${className}`} />;
}

/** Three marker dots used as the logo mark. */
export function LogoMark() {
  return (
    <span aria-hidden="true" className="flex items-center gap-0.5">
      <span className="h-2 w-2 rounded-full bg-marker-games" />
      <span className="h-2 w-2 rounded-full bg-marker-crafts" />
      <span className="h-2 w-2 rounded-full bg-marker-face" />
    </span>
  );
}
