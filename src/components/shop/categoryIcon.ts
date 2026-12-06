import { Anchor, Ear, Glasses, Hand, HardHat, Package, Shirt, TriangleAlert, Wind } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { BootIcon } from "../ui/BootIcon";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const rules: [RegExp, Icon][] = [
  [/calzado|bota|zapato/i, BootIcon],
  [/cabeza|casco/i, HardHat],
  [/mano|guante/i, Hand],
  [/visual|gafa|lente|ocular/i, Glasses],
  [/respir|mascar/i, Wind],
  [/audit|oído|oido/i, Ear],
  [/altura|arn[eé]s/i, Anchor],
  [/dotaci|chaleco|ropa|visibilidad|uniforme/i, Shirt],
  [/se[ñn]al/i, TriangleAlert],
];

/** Ícono que se muestra cuando un producto no tiene foto, según su categoría. */
export function iconForCategory(category: string): Icon {
  return rules.find(([pattern]) => pattern.test(category))?.[1] ?? Package;
}
