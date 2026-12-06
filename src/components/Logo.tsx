import { useId } from "react";

type MarkProps = {
  className?: string;
  /** "flame" naranja, "navy" degradado azul, "current" hereda el color del texto */
  tone?: "flame" | "navy" | "current";
};

const MARK_PATH =
  "M590 118H1040Q1086 118 1086 165V262Q1086 277 1071 277H990Q980 277 980 267V257Q980 222 945 222H822Q790 222 800 255L860 400Q875 435 912 435H965Q980 435 980 420V375Q980 368 973 363L945 343Q935 330 950 330H1076Q1086 330 1086 340V490Q1086 542 1035 542H830Q745 542 722 490Q695 430 677 378Q668 355 655 355Q642 355 633 378Q610 435 585 495Q565 542 480 542H387L555 138Q565 118 590 118Z";

/** Isotipo "AG" redibujado en SVG. Sustitúyelo por el vector oficial cuando lo tengas. */
export function ArmuxMark({ className, tone = "flame" }: MarkProps) {
  const gradientId = useId();
  const fill = tone === "flame" ? "#D9562B" : tone === "navy" ? `url(#${gradientId})` : "currentColor";

  return (
    <svg viewBox="387 118 699 424" className={className} aria-hidden="true">
      {tone === "navy" && (
        <defs>
          <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#1E4068" />
            <stop offset="1" stopColor="#4460A8" />
          </linearGradient>
        </defs>
      )}
      <path d={MARK_PATH} fill={fill} />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <ArmuxMark className="h-8 w-auto" />
      <span className="whitespace-nowrap font-brand text-[0.95rem] font-semibold uppercase tracking-[0.2em] text-fg">
        Armux <span className="hidden text-muted sm:inline">Group</span>
      </span>
    </span>
  );
}
