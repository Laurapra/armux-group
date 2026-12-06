import type { Catalog } from "./schema";

/**
 * Catálogo de ejemplo. Solo se usa cuando no hay VITE_SHEETS_API_URL configurada,
 * para poder ver la tienda funcionando antes de conectar la hoja de Google.
 * La tasa es un valor de muestra, no la tasa del día.
 */
export function demoCatalog(): Catalog {
  return {
    ok: true,
    actualizado: new Date().toISOString(),
    tienda: { nombre: "ARMUX GROUP", whatsapp: "", stockBajo: 5, mostrarAgotados: true },
    tasas: { VES: 897.54, EUR: 0.8965, USDT: 1, fuente: "Tasa de ejemplo", fecha: new Date().toISOString() },
    impuestos: { ivaPorcentaje: 16, preciosIncluyenIva: true, cobrarIgtf: false, igtfPorcentaje: 3 },
    monedas: ["USD", "VES", "EUR", "USDT"],
    pagos: [
      { id: "pago-movil", nombre: "Pago móvil", moneda: "VES", aplicaIgtf: false, instrucciones: "Te enviamos los datos por WhatsApp al confirmar." },
      { id: "transferencia", nombre: "Transferencia en bolívares", moneda: "VES", aplicaIgtf: false, instrucciones: "Te enviamos los datos por WhatsApp al confirmar." },
      { id: "zelle", nombre: "Zelle", moneda: "USD", aplicaIgtf: true, instrucciones: "Te enviamos el correo Zelle al confirmar." },
      { id: "efectivo", nombre: "Efectivo en dólares", moneda: "USD", aplicaIgtf: true, instrucciones: "Pagas al retirar o recibir." },
      { id: "usdt", nombre: "USDT (Binance Pay)", moneda: "USDT", aplicaIgtf: true, instrucciones: "Te enviamos el ID de Binance al confirmar." },
    ],
    entregas: [
      { id: "retiro", nombre: "Retiro en tienda", costoUsd: 0, requiereDireccion: false, detalle: "Sin costo" },
      { id: "delivery", nombre: "Delivery en la ciudad", costoUsd: 3, requiereDireccion: true, detalle: "Mismo día o siguiente" },
      { id: "encomienda", nombre: "Envío nacional por encomienda", costoUsd: 0, requiereDireccion: true, detalle: "Cobro en destino" },
    ],
    productos: [
      { sku: "CAL-001", nombre: "Bota de seguridad dieléctrica", categoria: "Calzado de seguridad", marca: "Armux", descripcion: "Bota de cuero graso con puntera de composite y suela antideslizante resistente a hidrocarburos. Para electricistas y trabajo industrial general.", precioUsd: 48, precioOfertaUsd: 42, cantidad: 36, disponible: true, tallas: ["38", "39", "40", "41", "42", "43", "44"], imagen: "", destacado: true },
      { sku: "CAL-002", nombre: "Bota de caucho caña alta", categoria: "Calzado de seguridad", marca: "Armux", descripcion: "Bota impermeable con puntera de acero y forro interno. Resistente a químicos y aceites.", precioUsd: 26, precioOfertaUsd: null, cantidad: 4, disponible: true, tallas: ["39", "40", "41", "42", "43"], imagen: "", destacado: true },
      { sku: "CAL-003", nombre: "Botín de seguridad tipo tenis", categoria: "Calzado de seguridad", marca: "Armux", descripcion: "Calzado liviano con puntera de composite y malla transpirable.", precioUsd: 55, precioOfertaUsd: null, cantidad: 0, disponible: false, tallas: ["40", "41", "42"], imagen: "", destacado: false },
      { sku: "CAB-001", nombre: "Casco dieléctrico con ratchet", categoria: "Protección de cabeza", marca: "Armux", descripcion: "Casco de polietileno de alta densidad, suspensión de 6 apoyos y ajuste tipo ratchet. Ranuras para accesorios.", precioUsd: 14.5, precioOfertaUsd: null, cantidad: 120, disponible: true, tallas: [], imagen: "", destacado: true },
      { sku: "CAB-002", nombre: "Barbuquejo de 4 puntos", categoria: "Protección de cabeza", marca: "Armux", descripcion: "Barbuquejo con mentonera y hebilla de liberación rápida.", precioUsd: 3.5, precioOfertaUsd: null, cantidad: 200, disponible: true, tallas: [], imagen: "", destacado: false },
      { sku: "MAN-001", nombre: "Guante anticorte recubierto", categoria: "Protección de manos", marca: "Armux", descripcion: "Guante tejido sin costuras con recubrimiento de nitrilo. Buen agarre en húmedo.", precioUsd: 6.8, precioOfertaUsd: 5.9, cantidad: 300, disponible: true, tallas: ["S", "M", "L", "XL"], imagen: "", destacado: true },
      { sku: "MAN-002", nombre: "Guante de vaqueta", categoria: "Protección de manos", marca: "Armux", descripcion: "Guante de cuero para manejo de materiales y trabajo pesado.", precioUsd: 4.2, precioOfertaUsd: null, cantidad: 3, disponible: true, tallas: ["M", "L"], imagen: "", destacado: false },
      { sku: "VIS-001", nombre: "Gafa de seguridad antiempañante", categoria: "Protección visual", marca: "Armux", descripcion: "Lente de policarbonato con protección UV y brazos ajustables.", precioUsd: 3.9, precioOfertaUsd: null, cantidad: 450, disponible: true, tallas: [], imagen: "", destacado: true },
      { sku: "RES-001", nombre: "Respirador media cara", categoria: "Protección respiratoria", marca: "Armux", descripcion: "Respirador reutilizable de doble cartucho. Los cartuchos se venden por separado.", precioUsd: 18, precioOfertaUsd: null, cantidad: 40, disponible: true, tallas: ["M", "L"], imagen: "", destacado: false },
      { sku: "AUD-001", nombre: "Protector auditivo tipo copa", categoria: "Protección auditiva", marca: "Armux", descripcion: "Orejeras con diadema ajustable y almohadillas reemplazables.", precioUsd: 9.5, precioOfertaUsd: null, cantidad: null, disponible: true, tallas: [], imagen: "", destacado: false },
      { sku: "ALT-001", nombre: "Arnés multipropósito 4 argollas", categoria: "Trabajo en alturas", marca: "Armux", descripcion: "Arnés de cuerpo completo en reata de poliéster con herrajes de acero y soporte lumbar.", precioUsd: 62, precioOfertaUsd: null, cantidad: 18, disponible: true, tallas: [], imagen: "", destacado: true },
      { sku: "DOT-001", nombre: "Chaleco reflectivo", categoria: "Dotación y alta visibilidad", marca: "Armux", descripcion: "Chaleco de malla con cintas reflectivas y cierre frontal.", precioUsd: 4.5, precioOfertaUsd: null, cantidad: 0, disponible: false, tallas: ["M", "L", "XL"], imagen: "", destacado: false },
    ],
  };
}
