import { z } from "zod";

/**
 * Contrato entre la hoja de Google (Apps Script) y la web.
 * Todo lo que llega se valida aquí: si una fila viene mal, se descarta
 * esa fila y el resto del catálogo sigue funcionando.
 */

export const currencyCodes = ["USD", "VES", "EUR", "USDT"] as const;
export type CurrencyCode = (typeof currencyCodes)[number];

export const productSchema = z.object({
  sku: z.string().min(1),
  nombre: z.string().min(1),
  categoria: z.string().min(1).default("General"),
  marca: z.string().default(""),
  descripcion: z.string().default(""),
  precioUsd: z.number().nonnegative(),
  precioOfertaUsd: z.number().positive().nullable().default(null),
  /** null = no se lleva conteo (stock ilimitado mientras el estado sea "En stock") */
  cantidad: z.number().int().nonnegative().nullable().default(null),
  disponible: z.boolean(),
  tallas: z.array(z.string()).default([]),
  imagen: z.string().default(""),
  destacado: z.boolean().default(false),
});
export type Product = z.infer<typeof productSchema>;

export const paymentSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1),
  moneda: z.enum(currencyCodes),
  aplicaIgtf: z.boolean().default(false),
  instrucciones: z.string().default(""),
});
export type PaymentMethod = z.infer<typeof paymentSchema>;

export const deliverySchema = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1),
  costoUsd: z.number().nonnegative().default(0),
  requiereDireccion: z.boolean().default(false),
  detalle: z.string().default(""),
});
export type DeliveryMethod = z.infer<typeof deliverySchema>;

const ratesSchema = z.object({
  /** Bolívares por 1 USD (tasa oficial BCV o manual) */
  VES: z.number().positive(),
  /** Euros por 1 USD, derivado de las tasas BCV de dólar y euro */
  EUR: z.number().positive().nullable().default(null),
  /** USDT por 1 USD */
  USDT: z.number().positive().default(1),
  fuente: z.string().default(""),
  fecha: z.string().default(""),
});
export type Rates = z.infer<typeof ratesSchema>;

const taxesSchema = z.object({
  ivaPorcentaje: z.number().min(0).max(100).default(16),
  preciosIncluyenIva: z.boolean().default(true),
  cobrarIgtf: z.boolean().default(false),
  igtfPorcentaje: z.number().min(0).max(100).default(3),
});
export type Taxes = z.infer<typeof taxesSchema>;

const storeSchema = z.object({
  nombre: z.string().default("ARMUX GROUP"),
  whatsapp: z.string().default(""),
  stockBajo: z.number().int().nonnegative().default(5),
  mostrarAgotados: z.boolean().default(true),
});

const catalogEnvelope = z.object({
  ok: z.literal(true),
  actualizado: z.string().default(""),
  tienda: storeSchema,
  tasas: ratesSchema,
  impuestos: taxesSchema,
  monedas: z.array(z.enum(currencyCodes)).min(1).default(["USD", "VES"]),
  pagos: z.array(z.unknown()).default([]),
  entregas: z.array(z.unknown()).default([]),
  productos: z.array(z.unknown()).default([]),
});

export type Catalog = Omit<z.infer<typeof catalogEnvelope>, "pagos" | "entregas" | "productos"> & {
  pagos: PaymentMethod[];
  entregas: DeliveryMethod[];
  productos: Product[];
};

function keepValid<T>(rows: unknown[], schema: z.ZodType<T>, label: string): T[] {
  const valid: T[] = [];
  rows.forEach((row, index) => {
    const result = schema.safeParse(row);
    if (result.success) valid.push(result.data);
    else console.warn(`[catálogo] ${label} #${index + 1} descartado:`, z.prettifyError(result.error));
  });
  return valid;
}

export function parseCatalog(raw: unknown): Catalog {
  const envelope = catalogEnvelope.parse(raw);
  const monedas = envelope.monedas.filter((code) => code !== "EUR" || envelope.tasas.EUR !== null);
  return {
    ...envelope,
    monedas: monedas.includes("USD") ? monedas : ["USD", ...monedas],
    pagos: keepValid(envelope.pagos, paymentSchema, "método de pago"),
    entregas: keepValid(envelope.entregas, deliverySchema, "método de entrega"),
    productos: keepValid(envelope.productos, productSchema, "producto"),
  };
}

/* ---------- Pedidos ---------- */

export type OrderLine = { sku: string; talla: string; cantidad: number };

export type OrderRequest = {
  cliente: { nombre: string; telefono: string; documento: string; direccion: string; notas: string };
  pagoId: string;
  entregaId: string;
  items: OrderLine[];
};

export const orderResponseSchema = z.discriminatedUnion("ok", [
  z.object({
    ok: z.literal(true),
    numero: z.string(),
    totalUsd: z.number(),
    totalBs: z.number(),
    tasaBs: z.number(),
  }),
  z.object({
    ok: z.literal(false),
    error: z.string(),
    agotados: z.array(z.string()).default([]),
  }),
]);
export type OrderConfirmation = Extract<z.infer<typeof orderResponseSchema>, { ok: true }>;
