import { motion } from "framer-motion";

export const EASE = [0.16, 1, 0.3, 1];

export const Reveal = ({ children, delay = 0, className = "", y = 32 }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.9, delay, ease: EASE }}
  >
    {children}
  </motion.div>
);

export const MaskLines = ({ lines, className = "", delay = 0, inView = false }) => (
  <motion.span
    className={`block ${className}`}
    initial="hidden"
    {...(inView ? { whileInView: "show", viewport: { once: true, amount: 0.1 } } : { animate: "show" })}
  >
    {lines.map((line, i) => (
      <span key={i} className="block overflow-hidden pb-[0.08em]">
        <motion.span
          className="block"
          variants={{ hidden: { y: "110%" }, show: { y: 0 } }}
          transition={{ duration: 1.1, delay: delay + i * 0.12, ease: EASE }}
        >
          {line}
        </motion.span>
      </span>
    ))}
  </motion.span>
);

export const SectionHead = ({ eyebrow, title, action, testid }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-16">
    <div>
      <Reveal><p className="eyebrow mb-4">{eyebrow}</p></Reveal>
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.05]" data-testid={testid}>
        <MaskLines lines={[title]} inView />
      </h2>
    </div>
    {action}
  </div>
);
