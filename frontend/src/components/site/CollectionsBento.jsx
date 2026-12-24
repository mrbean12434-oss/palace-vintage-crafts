import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SectionHead, EASE } from "./Motion";
import { COLLECTIONS } from "../../data/content";

export const CollectionsBento = () => (
  <section data-testid="trending-collections-bento" className="py-24 md:py-36">
    <div className="max-w-[1440px] mx-auto px-5 md:px-10">
      <SectionHead eyebrow="Spotlight" title="Trending Collections" testid="collections-title" />
      <div className="grid grid-cols-1 md:grid-cols-12 md:auto-rows-[300px] gap-4 md:gap-5">
        {COLLECTIONS.map((c, i) => (
          <motion.a
            key={c.id}
            href="#categories"
            data-testid={`collection-${c.id}`}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 1, delay: i * 0.08, ease: EASE }}
            className={`group relative overflow-hidden min-h-[320px] md:min-h-0 bg-[#1B1B1A] ${c.cls}`}
          >
            <img src={c.image} alt={c.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.07]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#121211]/85 via-[#121211]/20 to-transparent" />
            <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-end text-[#F5F2EB]">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#DFCA9D]">{c.tag}</p>
              <h3 className={`font-serif mt-3 leading-[1.05] ${i === 0 ? "text-4xl md:text-6xl" : "text-3xl md:text-4xl"}`}>{c.title}</h3>
              <div className="mt-4 flex items-end justify-between gap-6">
                <p className="text-sm text-stone-200 max-w-sm">{c.subtitle}</p>
                <span className="shrink-0 w-11 h-11 rounded-full border border-[#F5F2EB]/40 grid place-items-center transition-[background-color,transform] duration-500 group-hover:bg-[#B89658] group-hover:border-[#B89658] group-hover:rotate-45">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  </section>
);
