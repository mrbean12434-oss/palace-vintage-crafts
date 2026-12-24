import { SectionHead, Reveal } from "./Motion";
import { JOURNAL } from "../../data/content";

export const Journal = () => (
  <section data-testid="curators-journal" className="py-24 md:py-36">
    <div className="max-w-[1440px] mx-auto px-5 md:px-10">
      <SectionHead eyebrow="The Palace Journal" title="Stories from the collection" testid="journal-title" />
      <div className="grid md:grid-cols-3 gap-10 md:gap-8">
        {JOURNAL.map((j, i) => (
          <Reveal key={j.id} delay={i * 0.1} className={i === 1 ? "md:mt-20" : ""}>
            <a href="#top" data-testid={`journal-${j.id}`} className="group block">
              <div className="aspect-[4/5] overflow-hidden bg-[#EFEBE3]">
                <img src={j.image} alt={j.title} loading="lazy" className="w-full h-full object-cover grayscale-[35%] transition-[transform,filter] duration-[1200ms] group-hover:scale-105 group-hover:grayscale-0" />
              </div>
              <p className="mt-6 eyebrow">{j.kicker}</p>
              <h3 className="mt-3 font-serif text-2xl leading-snug group-hover:text-[#8C6F38] transition-colors duration-300">{j.title}</h3>
            </a>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
