import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { steps } from "../../data/content";
import { SectionHeading } from "../ui/SectionHeading";

export function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 60%"] });
  const pathLength = useSpring(scrollYProgress, { stiffness: 80, damping: 22 });

  return (
    <section className="relative overflow-hidden bg-surface py-20 lg:py-28">
      <div className="shell">
        <SectionHeading
          align="center"
          eyebrow="Cómo funciona"
          title={
            <>
              De la solicitud a tu bodega, <span className="text-accent">en cuatro pasos</span>
            </>
          }
        />

        <div ref={ref} className="relative mt-16">
          {/* Ruta que se dibuja con el scroll (solo escritorio) */}
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
            className="absolute inset-x-0 top-0 hidden h-28 w-full lg:block"
          >
            <path
              d="M0 60C150 -20 150 140 300 60S450 -20 600 60S750 140 900 60S1050 -20 1200 60"
              stroke="var(--line)"
              strokeWidth="3"
              strokeDasharray="2 12"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <motion.path
              d="M0 60C150 -20 150 140 300 60S450 -20 600 60S750 140 900 60S1050 -20 1200 60"
              stroke="#E8622F"
              strokeWidth="5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength }}
            />
          </svg>

          <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <motion.li
                key={step.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center text-center"
              >
                <span className="relative grid size-28 place-items-center">
                  <span className="absolute inset-3 rounded-full border border-line bg-bg shadow-xl shadow-navy-900/10" />
                  <span className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-primary/40" />
                  <step.icon className="relative size-9 text-primary" strokeWidth={1.7} />
                  <span className="absolute -right-1 -top-1 grid size-9 place-items-center rounded-full bg-flame-600 font-display text-sm font-bold text-white shadow-lg shadow-flame-600/40">
                    {index + 1}
                  </span>
                </span>
                <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 max-w-[17rem] text-sm leading-relaxed text-muted">{step.description}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
