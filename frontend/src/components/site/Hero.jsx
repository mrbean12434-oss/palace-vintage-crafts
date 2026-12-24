import { useRef } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { MaskLines, EASE } from "./Motion";
import { IMG } from "../../data/content";

export const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 80, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 80, damping: 18 });

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section ref={ref} id="top" data-testid="hero-section" onMouseMove={onMove} className="relative bg-[#121211] text-[#F5F2EB] overflow-hidden grain">
      <div className="spotlight" />
      <div className="relative max-w-[1440px] mx-auto px-5 md:px-10 pt-14 md:pt-20 pb-16 md:pb-24 grid lg:grid-cols-12 gap-12 items-center min-h-[calc(100svh-120px)]">
        <motion.div style={{ y: textY }} className="lg:col-span-7 relative z-10">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.2 }} className="eyebrow !text-[#DFCA9D] mb-8 flex items-center gap-3">
            <span className="w-10 h-px bg-[#B89658]" /> Antiques · Vintage · Rare Design
          </motion.p>
          <h1 data-testid="hero-title" className="font-serif text-[13vw] sm:text-7xl lg:text-[7.2rem] leading-[0.92] tracking-[-0.03em]">
            <MaskLines lines={["The most", <em key="e" className="text-[#DFCA9D] font-normal">beautiful</em>, "things on earth."]} delay={0.3} />
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1, ease: EASE }} className="mt-8 max-w-md text-sm sm:text-base text-stone-300 leading-relaxed">
            Antique furniture, fine jewelry, vintage fashion and art from trusted dealers around the world — authenticated, insured and delivered with care.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.15, ease: EASE }} className="mt-10 flex flex-wrap gap-4">
            <a href="#new" data-testid="hero-shop-btn" className="btn-gold group">Shop New Arrivals <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" /></a>
            <a href="#protection" data-testid="hero-protection-btn" className="btn-ghost-light">How We Protect You</a>
          </motion.div>
        </motion.div>

        <div className="lg:col-span-5 relative [perspective:1200px]">
          <motion.div
            initial={{ clipPath: "inset(100% 0 0 0 round 999px 999px 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0 round 999px 999px 0 0)" }}
            transition={{ duration: 1.6, delay: 0.4, ease: EASE }}
            style={{ rotateX: rx, rotateY: ry }}
            className="relative aspect-[3/4] w-full max-w-[480px] mx-auto overflow-hidden rounded-t-full ring-1 ring-[#DFCA9D]/30"
          >
            <motion.img style={{ y: imgY, scale: 1.2 }} src={IMG.hero} alt="Antique salon interior" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#121211]/70 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#DFCA9D]">Featured Room</p>
                <p className="font-serif text-xl mt-1">The Gilded Salon</p>
              </div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-stone-300">No. 01</span>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.2, delay: 1.3, ease: EASE }}
            className="absolute -left-2 sm:left-0 top-6 w-28 h-28 sm:w-32 sm:h-32"
          >
            <svg viewBox="0 0 100 100" className="w-full h-full animate-[spin_24s_linear_infinite]">
              <defs><path id="circ" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
              <text fill="#DFCA9D" fontSize="9" letterSpacing="2.2"><textPath href="#circ">PALACE · VINTAGE · CRAFTS · AUTHENTIC ·</textPath></text>
            </svg>
            <span className="absolute inset-0 grid place-items-center"><span className="w-3 h-3 rotate-45 bg-[#B89658]" /></span>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
