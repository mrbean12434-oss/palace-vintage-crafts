import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { Reveal, MaskLines } from "./Motion";
import { useShop } from "../../context/Shop";
import { useProducts, imgUrl, money, askPrice } from "../../lib/api";

// Spotlights the piece the owner marked as featured.
export const DailyEdit = () => {
  const ref = useRef(null);
  const { setOffer } = useShop();
  const { data } = useProducts({ featured: true, limit: 1 });
  const item = data?.items?.[0];
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section ref={ref} data-testid="daily-edit-spotlight" className={`bg-[#121211] text-[#F5F2EB] overflow-hidden grain relative ${item ? "py-24 md:py-36" : ""}`}>
      {item && (
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-12 lg:gap-20 items-center relative">
          <div className="lg:col-span-6 relative">
            <Link to={`/piece/${item.slug}`} aria-label={item.title} className="block relative aspect-[4/5] overflow-hidden [clip-path:polygon(8%_0,100%_0,100%_92%,92%_100%,0_100%,0_8%)]">
              <motion.img style={{ y, scale: 1.18 }} src={imgUrl(item.images[0])} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />
            </Link>
            <span className="absolute -top-6 -left-2 md:-left-6 font-serif italic text-[#B89658]/30 text-[9rem] leading-none select-none">“</span>
          </div>
          <div className="lg:col-span-6">
            <Reveal><p className="eyebrow !text-[#DFCA9D] mb-6">Your Daily Edit</p></Reveal>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-tight">
              <MaskLines lines={["The piece", "we can't stop", "looking at."]} inView />
            </h2>
            <Reveal delay={0.2}>
              <p data-testid="daily-edit-title" className="mt-8 text-stone-300 leading-relaxed max-w-lg">{item.title}</p>
              <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-8 max-w-lg">
                {[["Origin", item.origin || "—"], ["Category", item.category], [item.sold ? "Sold for" : "Ask", money(askPrice(item))]].map(([k, v]) => (
                  <div key={k}><dt className="text-[11px] uppercase tracking-[0.2em] text-stone-400">{k}</dt><dd className="mt-2 font-serif text-lg">{v}</dd></div>
                ))}
              </dl>
              <div className="mt-10 flex flex-wrap gap-4">
                {!item.sold && <button data-testid="daily-edit-offer-btn" onClick={() => setOffer(item)} className="btn-gold">Make an Offer</button>}
                <Link to={`/piece/${item.slug}`} data-testid="daily-edit-view-btn" className="btn-ghost-light">View the Piece</Link>
              </div>
            </Reveal>
          </div>
        </div>
      )}
    </section>
  );
};
