import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const MotionLink = motion.create(Link);
import { SectionHead, EASE } from "./Motion";
import { CATEGORIES } from "../../data/content";

export const Categories = () => (
  <section id="categories" data-testid="shop-by-category" className="bg-[#F5F2EB] py-24 md:py-36">
    <div className="max-w-[1440px] mx-auto px-5 md:px-10">
      <SectionHead eyebrow="Browse the house" title="Shop by Category" testid="categories-title" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-x-4 gap-y-10 md:gap-x-6">
        {CATEGORIES.map((c, i) => (
          <MotionLink
            key={c.name}
            to={`/shop?category=${encodeURIComponent(c.name)}`}
            data-testid={`category-${i}`}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.9, delay: i * 0.07, ease: EASE }}
            className={`group block ${i % 2 ? "lg:mt-16" : ""}`}
          >
            <div className="aspect-[3/4] overflow-hidden rounded-t-full bg-[#E8E2D6]">
              <img src={c.image} alt={c.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <h3 className="font-serif text-lg leading-tight">{c.name}</h3>
              <span className="w-6 h-px bg-[#141413] transition-[width] duration-500 group-hover:w-10" />
            </div>
          </MotionLink>
        ))}
      </div>
    </div>
  </section>
);
