export function TeamMark({
  name,
  logo,
  className = "size-10",
}: {
  name: string;
  logo: string | null;
  className?: string;
}) {
  let safeLogo: string | null = null;
  if (logo) {
    try {
      const parsed = new URL(logo);
      if (parsed.protocol === "https:") safeLogo = parsed.toString();
    } catch {
      safeLogo = null;
    }
  }
  return (
    <div
      aria-label={name}
      role={safeLogo ? "img" : undefined}
      className={`grid shrink-0 place-items-center overflow-hidden rounded-xl border border-white/[0.07] bg-[#171f2d] text-[10px] font-bold text-slate-300 ${className}`}
      style={safeLogo ? { backgroundImage: `url("${safeLogo}")`, backgroundPosition: "center", backgroundSize: "contain", backgroundRepeat: "no-repeat" } : undefined}
    >
      {!safeLogo && name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}
    </div>
  );
}
