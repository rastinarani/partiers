const PEOPLE = {
  manna: { label: "Manna", bg: "#d6ebe6", skin: "#d9a07a", hair: "#1c1a1f" },
  nikki: { label: "Nikki", bg: "#ece3f8", skin: "#edc09a", hair: "#7a3fd1" },
} as const;

export type PortraitName = keyof typeof PEOPLE;

/** Flat drawn portraits of Nikki and Manna, used until real photos are added. */
export function Portrait({ who, className = "" }: { who: PortraitName; className?: string }) {
  const p = PEOPLE[who];
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label={`Illustration of ${p.label}`}
      className={`shrink-0 rounded-xl ${className}`}
    >
      <rect width="120" height="120" fill={p.bg} />
      {who === "nikki" && (
        <>
          <circle cx="38" cy="24" r="10" fill={p.hair} />
          <circle cx="82" cy="24" r="10" fill={p.hair} />
        </>
      )}
      {/* hair behind the head */}
      {who === "manna" ? (
        <path d="M31 60C28 30 45 19 60 19s32 11 29 41l2 34H29Z" fill={p.hair} />
      ) : (
        <path d="M33 60C30 31 46 21 60 21s30 10 27 39l-1 18H34Z" fill={p.hair} />
      )}
      {/* shirt and neck */}
      <path d="M18 120c0-21 18-30 42-30s42 9 42 30Z" fill={who === "manna" ? "#1f1b16" : "#d99a00"} />
      <rect x="52" y="76" width="16" height="18" rx="6" fill={p.skin} />
      <rect x="52" y="76" width="16" height="8" rx="4" fill="#000" opacity="0.08" />
      {/* head */}
      <ellipse cx="60" cy="56" rx="26" ry="29" fill={p.skin} />
      {/* fringe */}
      {who === "manna" ? (
        <path d="M33 54C32 33 46 25 60 25s28 8 27 29c-8-10-19-14-29-16-9 3-19 7-25 16Z" fill={p.hair} />
      ) : (
        <path d="M33 52c1-20 14-27 27-27s26 7 27 27c-9-6-17-10-27-10s-18 4-27 10Z" fill={p.hair} />
      )}
      {/* face */}
      <circle cx="50" cy="59" r="2.8" fill="#2a2320" />
      <circle cx="70" cy="59" r="2.8" fill="#2a2320" />
      <ellipse cx="44" cy="68" rx="5" ry="3" fill="#e2766a" opacity="0.3" />
      <ellipse cx="76" cy="68" rx="5" ry="3" fill="#e2766a" opacity="0.3" />
      <path d="M52 69q8 7 16 0" fill="none" stroke="#2a2320" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
