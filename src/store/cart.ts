import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { OrderLine } from "../lib/schema";

type CartState = {
  lines: OrderLine[];
  isOpen: boolean;
  add: (sku: string, talla: string, cantidad: number, max: number) => void;
  setQuantity: (sku: string, talla: string, cantidad: number) => void;
  remove: (sku: string, talla: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
};

const same = (line: OrderLine, sku: string, talla: string) => line.sku === sku && line.talla === talla;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      add: (sku, talla, cantidad, max) =>
        set((state) => {
          const existing = state.lines.find((line) => same(line, sku, talla));
          const next = Math.min((existing?.cantidad ?? 0) + cantidad, max);
          if (next <= 0) return state;
          return {
            isOpen: true,
            lines: existing
              ? state.lines.map((line) => (same(line, sku, talla) ? { ...line, cantidad: next } : line))
              : [...state.lines, { sku, talla, cantidad: next }],
          };
        }),
      setQuantity: (sku, talla, cantidad) =>
        set((state) => ({
          lines:
            cantidad <= 0
              ? state.lines.filter((line) => !same(line, sku, talla))
              : state.lines.map((line) => (same(line, sku, talla) ? { ...line, cantidad } : line)),
        })),
      remove: (sku, talla) => set((state) => ({ lines: state.lines.filter((line) => !same(line, sku, talla)) })),
      clear: () => set({ lines: [] }),
      setOpen: (isOpen) => set({ isOpen }),
    }),
    {
      name: "armux-carrito",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ lines: state.lines }),
    },
  ),
);
