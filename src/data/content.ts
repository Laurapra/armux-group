import type { ComponentType, SVGProps } from "react";
import {
  BadgeCheck,
  Boxes,
  Anchor,
  ClipboardList,
  Ear,
  Glasses,
  Hand,
  HardHat,
  Headset,
  PackageCheck,
  Shirt,
  Truck,
  TriangleAlert,
  Wind,
} from "lucide-react";
import { BootIcon } from "../components/ui/BootIcon";

/**
 * CONTENIDO DE LA PÁGINA DE INICIO (textos, cifras, datos de contacto).
 * Son de ejemplo: reemplázalos por los reales de ARMUX GROUP.
 * El inventario, los precios y la tasa NO están aquí: vienen de la hoja de Google.
 */

export type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export const site = {
  name: "ARMUX GROUP",
  tagline: "Seguridad industrial y EPP",
  // Número en formato internacional sin "+" ni espacios (ej. 573001234567).
  // Si se deja vacío, el formulario solo muestra el mensaje de confirmación.
  whatsapp: "",
  phone: "+00 000 000 0000",
  email: "ventas@tudominio.com",
  address: "Tu dirección, ciudad",
  hours: "Lun – Vie · 8:00 a. m. – 6:00 p. m.",
};

/** Anclas de la página de inicio. La tienda vive en /tienda. */
export const nav = [
  { label: "Categorías", href: "#categorias" },
  { label: "Por qué Armux", href: "#nosotros" },
  { label: "Empresas", href: "#empresas" },
  { label: "Contacto", href: "#contacto" },
];

export const heroStats = [
  { value: 500, suffix: "+", label: "Referencias en catálogo" },
  { value: 48, suffix: " h", label: "Despacho promedio" },
  { value: 98, suffix: "%", label: "Entregas a tiempo" },
];

export const marquee = [
  "Botas de seguridad",
  "Cascos",
  "Guantes",
  "Gafas",
  "Protección auditiva",
  "Respiradores",
  "Arneses",
  "Chalecos reflectivos",
  "Señalización",
  "Dotación",
];

export type Category = {
  icon: Icon;
  title: string;
  description: string;
  items: string;
};

export const categories: Category[] = [
  {
    icon: BootIcon,
    title: "Calzado de seguridad",
    description: "Botas con puntera, dieléctricas, antideslizantes y de caucho.",
    items: "Botas · Botines · Tenis",
  },
  {
    icon: HardHat,
    title: "Protección de cabeza",
    description: "Cascos industriales, barbuquejos y accesorios acoplables.",
    items: "Cascos · Barbuquejos",
  },
  {
    icon: Hand,
    title: "Protección de manos",
    description: "Guantes anticorte, de nitrilo, vaqueta y dieléctricos.",
    items: "Anticorte · Nitrilo · Cuero",
  },
  {
    icon: Glasses,
    title: "Protección visual",
    description: "Gafas, monogafas y caretas con tratamiento antiempañante.",
    items: "Gafas · Caretas",
  },
  {
    icon: Wind,
    title: "Protección respiratoria",
    description: "Respiradores, cartuchos, filtros y mascarillas desechables.",
    items: "Respiradores · Filtros",
  },
  {
    icon: Ear,
    title: "Protección auditiva",
    description: "Tapones, protectores tipo copa y kits para casco.",
    items: "Tapones · Copas",
  },
  {
    icon: Anchor,
    title: "Trabajo en alturas",
    description: "Arneses, eslingas, líneas de vida y puntos de anclaje.",
    items: "Arneses · Eslingas",
  },
  {
    icon: Shirt,
    title: "Dotación y alta visibilidad",
    description: "Overoles, chalecos reflectivos e impermeables de trabajo.",
    items: "Chalecos · Overoles",
  },
];

export const reasons = [
  {
    icon: BadgeCheck,
    title: "Producto verificado",
    description:
      "Trabajamos con fabricantes que respaldan cada referencia con ficha técnica y certificado.",
  },
  {
    icon: Boxes,
    title: "Stock permanente",
    description:
      "Inventario de las tallas y referencias de mayor rotación para que tu operación no se detenga.",
  },
  {
    icon: Headset,
    title: "Asesoría técnica",
    description:
      "Te ayudamos a elegir el EPP correcto según el riesgo, la tarea y el entorno de trabajo.",
  },
  {
    icon: Truck,
    title: "Despacho a todo el país",
    description:
      "Enviamos a obra, planta o bodega con seguimiento de tu pedido de principio a fin.",
  },
];

export const bigStats = [
  { value: 10, suffix: "+", label: "Años de experiencia" },
  { value: 1200, suffix: "+", label: "Empresas atendidas" },
  { value: 8, suffix: "", label: "Líneas de protección" },
  { value: 24, suffix: " h", label: "Respuesta a cotizaciones" },
];

export const steps = [
  {
    icon: ClipboardList,
    title: "Cuéntanos qué necesitas",
    description: "Envíanos tu listado, tallas y cantidades, o pídenos asesoría según el riesgo.",
  },
  {
    icon: BadgeCheck,
    title: "Recibe tu cotización",
    description: "Te respondemos con precios, disponibilidad y fichas técnicas de cada referencia.",
  },
  {
    icon: PackageCheck,
    title: "Alistamos tu pedido",
    description: "Verificamos y empacamos cada referencia antes de que salga de bodega.",
  },
  {
    icon: Truck,
    title: "Lo llevamos a tu operación",
    description: "Despachamos a tu obra, planta o bodega con seguimiento del envío.",
  },
];

export const businessPerks = [
  "Precios por volumen para compras recurrentes",
  "Un asesor asignado a tu cuenta",
  "Dotación completa por cargo o área",
  "Soporte con fichas técnicas y certificados",
];

export const businessCards = [
  { icon: TriangleAlert, title: "Matriz de EPP", text: "Te ayudamos a definir la protección por cargo." },
  { icon: Boxes, title: "Pedidos programados", text: "Reposición periódica sin quedarte sin stock." },
  { icon: Truck, title: "Entrega en sitio", text: "Directo a obra, planta o bodega." },
];
