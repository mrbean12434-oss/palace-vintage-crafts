import { ShieldCheck, RotateCcw, Scale, BadgeCheck, Clock, Truck } from "lucide-react";
import { motion } from "framer-motion";
import { MaskLines, Reveal, EASE } from "./Motion";
import { PROTECTION } from "../../data/content";

const ICONS = [ShieldCheck, RotateCcw, Scale, BadgeCheck, Clock, Truck];

export const Protection = () => (
  <section id="protection" data-testid="purchase-protection-trust" className="bg-[#121211] text-[#F5F2EB] py-24 md:py-36 grain relative">
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-14 relative">
      <div className="lg:col-span-4">
        <Reveal><p className="eyebrow !text-[#DFCA9D] mb-6">Palace Purchase Protection</p></Reveal>
        <h2 className="font-serif text-4xl sm:text-5xl leading-[1.04] tracking-tight">
          <MaskLines lines={["Shop with", "confidence.", <em key="e" className="text-[#DFCA9D]">We've got you.</em>]} inView />
        </h2>
        <Reveal delay={0.2}><a href="#newsletter" data-testid="protection-learn-more" className="mt-10 inline-flex btn-ghost-light">Learn More</a></Reveal>
      </div>
      <div className="lg:col-span-8 grid sm:grid-cols-2 border-t border-l border-white/10">
        {PROTECTION.map((p, i) => {
          const Icon = ICONS[i];
          return (
            <motion.div
              key={p.title}
              data-testid={`protection-item-${i}`}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.9, delay: i * 0.06, ease: EASE }}
              className="group p-8 md:p-10 border-r border-b border-white/10 hover:bg-white/[0.03] transition-colors duration-500"
            >
              <Icon className="w-6 h-6 text-[#B89658] transition-transform duration-500 group-hover:-translate-y-1" strokeWidth={1.4} />
              <h3 className="font-serif text-2xl mt-6">{p.title}</h3>
              <p className="mt-3 text-sm text-stone-300 leading-relaxed">{p.text}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  </section>
);
