import type { ReactNode } from "react";
import { Link } from "react-router";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, BadgeCheck, Check, HardHat, MapPin, ShieldCheck, Truck } from "lucide-react";
import { heroStats } from "../../data/content";
import { ArmuxMark } from "../Logo";
import { BootIcon } from "../ui/BootIcon";
import { Counter } from "../ui/Counter";

const ease = [0.22, 1, 0.36, 1] as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

export function Hero() {
  const { scrollY } = useScroll();
  const visualY = useTransform(scrollY, [0, 600], [0, 60]);

  return (
    <section id="inicio" className="relative overflow-hidden pb-16 pt-32 lg:pb-24 lg:pt-40">
      {/* Fondo: cuadrícula + halos de color */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-grid mask-fade opacity-70" />
        <div className="absolute -left-40 top-10 size-[32rem] rounded-full bg-navy-500/20 blur-[120px]" />
        <div className="absolute -right-32 top-48 size-[26rem] rounded-full bg-flame-500/15 blur-[120px]" />
      </div>

      <div className="shell relative grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.p
            variants={item}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 py-1.5 pl-1.5 pr-4 text-xs font-bold text-muted backdrop-blur sm:text-sm"
          >
            <span className="rounded-full bg-flame-600 px-2.5 py-1 text-[0.7rem] uppercase tracking-wider text-white">
              EPP
            </span>
            Seguridad industrial para tu equipo
          </motion.p>

          <motion.h1
            variants={item}
            className="mt-6 text-[2.6rem] font-extrabold leading-[1.08] sm:text-6xl xl:text-[4.5rem]"
          >
            Protección que{" "}
            <span className="relative whitespace-nowrap text-accent">
              trabaja
              <motion.svg
                viewBox="0 0 220 18"
                className="absolute -bottom-2 left-0 w-full"
                fill="none"
                aria-hidden="true"
              >
                <motion.path
                  d="M4 12C50 3 120 2 216 9"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: 0.9, ease }}
                />
              </motion.svg>
            </span>{" "}
            a tu ritmo.
          </motion.h1>

          <motion.p variants={item} className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Botas, cascos, guantes y todos los elementos de protección personal que tu operación necesita,
            con asesoría técnica y despacho a todo el país.
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/tienda"
              className="group inline-flex items-center gap-2 rounded-full bg-flame-600 px-7 py-3.5 text-[0.95rem] font-bold text-white shadow-xl shadow-flame-600/30 transition hover:-translate-y-0.5 hover:bg-flame-700"
            >
              Ir a la tienda
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#contacto"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-7 py-3.5 text-[0.95rem] font-bold text-fg transition hover:-translate-y-0.5 hover:border-primary hover:text-primary"
            >
              Solicitar cotización
            </a>
          </motion.div>

          <motion.dl
            variants={item}
            className="mt-12 grid max-w-xl grid-cols-3 divide-x divide-line border-t border-line pt-7"
          >
            {heroStats.map((stat, index) => (
              <div key={stat.label} className={index === 0 ? "pr-4" : "px-4 sm:px-6"}>
                <dd className="font-display text-3xl font-bold sm:text-4xl">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </dd>
                <dt className="mt-1 text-xs font-medium leading-snug text-muted sm:text-sm">{stat.label}</dt>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <motion.div style={{ y: visualY }}>
          <HeroVisual />
        </motion.div>
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, delay: 0.2, ease }}
      className="relative mx-auto aspect-square w-full max-w-[34rem]"
    >
      {/* Anillos orbitales */}
      <div
        aria-hidden="true"
        className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-primary/30"
      >
        <span className="absolute left-1/2 top-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-flame-500 shadow-[0_0_0_6px] shadow-flame-500/20" />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-[7%] animate-spin-reverse rounded-full border border-line"
      >
        <span className="absolute bottom-[14%] left-[14%] size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-primary" />
      </div>
      <div aria-hidden="true" className="absolute inset-[18%] rounded-full bg-[var(--glow)] blur-3xl" />

      {/* Tarjeta central */}
      <div className="absolute inset-[15%] overflow-hidden rounded-[2.75rem] bg-gradient-to-br from-navy-900 via-navy-700 to-navy-500 shadow-2xl shadow-navy-900/40 ring-1 ring-white/10">
        <div className="absolute inset-0 bg-dots text-white/[0.08]" />
        <ArmuxMark tone="current" className="absolute -bottom-6 -right-10 w-[85%] text-white/[0.07]" />
        <div className="absolute -left-16 -top-16 size-56 rounded-full bg-flame-500/30 blur-3xl" />

        <div className="relative flex h-full flex-col justify-between p-6 text-white sm:p-8">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white/10 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.18em] backdrop-blur">
              Kit de obra
            </span>
            <ArmuxMark className="h-5 w-auto" />
          </div>

          <div className="grid place-items-center">
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative grid size-24 place-items-center rounded-[1.75rem] bg-gradient-to-br from-flame-400 to-flame-600 shadow-2xl shadow-flame-600/50 sm:size-28"
            >
              <span className="absolute inset-0 animate-ping rounded-[1.75rem] bg-flame-500/30 [animation-duration:3s]" />
              <ShieldCheck className="relative size-12 sm:size-14" strokeWidth={1.75} />
            </motion.div>
          </div>

          <ul className="ml-auto w-fit space-y-1.5 text-sm font-semibold">
            {["Cabeza", "Manos", "Pies"].map((zone, index) => (
              <motion.li
                key={zone}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.1 + index * 0.15, duration: 0.5 }}
                className="flex items-center gap-2"
              >
                <span className="grid size-5 place-items-center rounded-full bg-flame-500">
                  <Check className="size-3" strokeWidth={3.5} />
                </span>
                {zone} protegidos
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      {/* Ruta naranja */}
      <svg viewBox="0 0 520 520" fill="none" aria-hidden="true" className="absolute inset-0 size-full">
        <motion.path
          d="M30 470C120 480 150 420 235 438S350 500 420 440S440 330 496 318"
          stroke="#E8622F"
          strokeWidth="10"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, delay: 0.7, ease: "easeInOut" }}
        />
      </svg>
      <motion.span
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.3, type: "spring", stiffness: 260, damping: 14 }}
        className="absolute right-[1%] top-[50%] grid size-10 place-items-center rounded-full bg-flame-600 text-white shadow-lg shadow-flame-600/40"
      >
        <MapPin className="size-5" />
      </motion.span>

      {/* Tarjetas flotantes */}
      <FloatingCard className="left-[2%] top-[1%]" delay={0}>
        <IconBadge tone="flame">
          <BootIcon className="size-5" />
        </IconBadge>
        <div>
          <p className="text-sm font-bold">Calzado dieléctrico</p>
          <p className="text-xs text-muted">Tallas 35 a 46</p>
        </div>
      </FloatingCard>

      <FloatingCard className="right-[-4%] top-[30%]" delay={1.2}>
        <IconBadge tone="navy">
          <HardHat className="size-5" />
        </IconBadge>
        <div>
          <p className="text-sm font-bold">Cascos</p>
          <p className="text-xs text-muted">Tipo I y II</p>
        </div>
      </FloatingCard>

      <FloatingCard className="bottom-[19%] left-[-4%]" delay={0.6}>
        <IconBadge tone="navy">
          <Truck className="size-5" />
        </IconBadge>
        <div>
          <p className="text-sm font-bold">Envío nacional</p>
          <p className="text-xs text-muted">Con seguimiento</p>
        </div>
      </FloatingCard>

      <FloatingCard className="bottom-[3%] right-[10%]" delay={1.8}>
        <BadgeCheck className="size-5 text-accent" />
        <p className="text-sm font-bold">Ficha técnica incluida</p>
      </FloatingCard>
    </motion.div>
  );
}

function FloatingCard({
  children,
  className,
  delay,
}: {
  children: ReactNode;
  className: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
      transition={{
        opacity: { duration: 0.6, delay: 0.9 + delay * 0.2 },
        scale: { duration: 0.6, delay: 0.9 + delay * 0.2 },
        y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay },
      }}
      className={`absolute flex items-center gap-3 rounded-2xl border border-line bg-surface/90 px-3.5 py-3 shadow-xl shadow-navy-900/10 backdrop-blur-md ${className}`}
    >
      {children}
    </motion.div>
  );
}

function IconBadge({ children, tone }: { children: ReactNode; tone: "flame" | "navy" }) {
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-xl text-white ${
        tone === "flame"
          ? "bg-gradient-to-br from-flame-400 to-flame-600"
          : "bg-gradient-to-br from-navy-700 to-navy-500"
      }`}
    >
      {children}
    </span>
  );
}
