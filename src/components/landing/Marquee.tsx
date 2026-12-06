import { marquee } from "../../data/content";
import { ArmuxMark } from "../Logo";

export function Marquee() {
  // Se duplica la lista para que el desplazamiento sea continuo.
  const items = [...marquee, ...marquee];
  return (
    <div className="relative border-y border-line bg-surface py-5">
      <div className="mask-x overflow-hidden">
        <ul className="flex w-max animate-marquee items-center gap-10 hover:[animation-play-state:paused]">
          {items.map((label, index) => (
            <li
              key={`${label}-${index}`}
              aria-hidden={index >= marquee.length}
              className="flex items-center gap-10 font-display text-lg font-semibold uppercase tracking-wide text-muted"
            >
              {label}
              <ArmuxMark className="h-4 w-auto opacity-90" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
