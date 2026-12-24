import Marquee from "react-fast-marquee";
import { MARQUEE } from "../../data/content";

export const EditorialMarquee = () => (
  <section data-testid="editorial-marquee" className="bg-[#F5F2EB] border-y border-[#141413]/10 py-6 md:py-8">
    <Marquee speed={28} autoFill gradient={false}>
      {MARQUEE.map((m) => (
        <span key={m} className="flex items-center font-serif italic text-2xl md:text-4xl text-[#141413] px-8 md:px-12">
          {m}
          <span className="ml-16 md:ml-24 w-2 h-2 rotate-45 bg-[#B89658] inline-block" />
        </span>
      ))}
    </Marquee>
  </section>
);
