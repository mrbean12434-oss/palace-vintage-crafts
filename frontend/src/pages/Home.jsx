import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ArrowDown, ArrowUpRight, Armchair, DoorOpen, Hammer } from "lucide-react";
import { Reveal, SectionHead } from "../components/site/Motion";
import { About } from "../components/site/About";
import { BUSINESS_PHOTOS, CONTACT } from "../data/content";
import { useSeo } from "../hooks/useSeo";

const HOME_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Palace Vintage Crafts",
  url: process.env.REACT_APP_SITE_URL || "https://palacevintagecrafts.com",
  telephone: CONTACT.phoneHref.replace("tel:", ""),
  email: CONTACT.email,
  description: "Palace Vintage Crafts creates handcrafted furniture in Jodhpur, including carved wooden consoles, cabinets, and architectural woodwork.",
};

const OFFERINGS = [
  { title: "Handcrafted furniture", text: "Tables, consoles, and cabinets made with thoughtful design and lasting character.", icon: Armchair },
  { title: "Carved woodwork", text: "Traditional carving and ornamental details bring depth and individuality to each piece.", icon: DoorOpen },
  { title: "Workshop craftsmanship", text: "Careful attention to materials, construction, and finish from the first cut to the final detail.", icon: Hammer },
];

const DIFFERENCES = [
  { number: "01", title: "Rooted in Jodhpur", text: "Our workshop is based in Jodhpur, Rajasthan, and the work reflects a strong connection to local craft." },
  { number: "02", title: "Carving in the design", text: "Ornamental woodwork is part of the form, from carved consoles and cabinets to panels and frames." },
  { number: "03", title: "Character in every detail", text: "We value expressive shapes, visible wood grain, and finishes that let a piece keep its individuality." },
];

const GALLERY = [
  { image: BUSINESS_PHOTOS.patinaConsole, alt: "Carved console with a blue-gray patina", label: "Patinated console", caption: "A weathered finish and carved apron give the piece its quiet presence.", className: "col-span-2 lg:col-span-8", aspect: "aspect-[3/2]" },
  { image: BUSINESS_PHOTOS.carvedArch, alt: "Carved wooden arch photographed in a warm studio", label: "Hand-carved wood detail", caption: "Floral carving set within an arched wooden frame.", className: "col-span-1 lg:col-span-4", aspect: "aspect-[4/5]" },
  { image: BUSINESS_PHOTOS.studdedCabinet, alt: "Studded wooden cabinet displayed in the workshop", label: "Studded wood cabinet", caption: "Metal studs and framed panels contrast with the richly worn wood.", className: "col-span-1 lg:col-span-4", aspect: "aspect-[4/5]" },
  { image: BUSINESS_PHOTOS.gildedDoor, alt: "Gold-panelled wooden door held upright in the workshop", label: "Gold-panelled door", caption: "A repeating grid of decorative, gold-toned panels.", className: "col-span-1 lg:col-span-4", aspect: "aspect-[4/5]", objectPosition: "center 40%" },
  { image: BUSINESS_PHOTOS.carvedFrame, alt: "Carved wooden frame set against a weathered door", label: "Carved wooden frame", caption: "Ornamental carving framed by weathered timber.", className: "col-span-1 lg:col-span-4", aspect: "aspect-[4/5]" },
  { image: BUSINESS_PHOTOS.carvedConsoles, alt: "Pair of carved wooden console tables", label: "Layered carved consoles", caption: "A pair of consoles with layered profiles and carved detail.", className: "col-span-2 lg:col-span-5", aspect: "aspect-[3/2]" },
  { image: BUSINESS_PHOTOS.wideConsole, alt: "Wide carved wooden console photographed against a warm neutral backdrop", label: "Carved console", caption: "A long silhouette with carved supports and a sculpted apron.", className: "col-span-2 lg:col-span-7", aspect: "aspect-[21/10]", objectPosition: "center 40%" },
];

export default function Home() {
  const { hash } = useLocation();
  useSeo({
    title: "Handcrafted Furniture in Jodhpur",
    description: "Explore Palace Vintage Crafts' handcrafted furniture in Jodhpur, including carved wooden consoles, cabinets, and architectural woodwork.",
    jsonLd: HOME_LD,
  });

  useEffect(() => {
    if (!hash) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <>
      <section id="top" className="relative min-h-[620px] sm:min-h-[680px] lg:min-h-[calc(100svh-110px)] bg-[#121211] text-[#F5F2EB] overflow-hidden">
        <img src={BUSINESS_PHOTOS.hero} alt="Wide carved wooden console photographed against a warm neutral backdrop" className="absolute inset-0 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#121211]/90 via-[#121211]/55 to-[#121211]/10" />
        <div className="relative max-w-[1440px] mx-auto px-5 md:px-10 py-24 sm:py-28 md:py-36 min-h-[620px] sm:min-h-[680px] lg:min-h-[calc(100svh-110px)] flex items-end">
          <div className="max-w-3xl">
            <p className="eyebrow !text-[#DFCA9D] mb-7 flex items-center gap-3">
              <span className="w-10 h-px bg-[#B89658]" /> Palace Vintage Crafts · Jodhpur
            </p>
            <h1 className="font-serif text-5xl sm:text-7xl lg:text-[6.5rem] leading-[0.94] tracking-[-0.04em]">
              Furniture with a story <em className="font-normal text-[#DFCA9D]">to tell.</em>
            </h1>
            <p className="mt-8 max-w-xl text-base sm:text-lg leading-relaxed text-stone-200">
              Discover handcrafted furniture, carved consoles, and expressive woodwork from our Jodhpur factory.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href="#gallery" className="btn-gold group">Explore the gallery <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-1" /></a>
              <a href="#contact" className="btn-ghost-light">Ask about a workshop visit</a>
            </div>
          </div>
        </div>
        <a href="#work" aria-label="Scroll to discover Palace Vintage Crafts" className="absolute bottom-7 right-6 md:right-10 text-[#DFCA9D]">
          <ArrowDown className="w-5 h-5" />
        </a>
      </section>

      <section id="approach" className="bg-[#141413] text-[#F5F2EB] py-24 md:py-32">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <Reveal>
            <p className="eyebrow !text-[#DFCA9D] mb-6">Our difference</p>
            <h2 className="max-w-3xl font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-tight">
              Craft rooted in place. <em className="font-normal text-[#DFCA9D]">Defined by detail.</em>
            </h2>
          </Reveal>
          <div className="mt-14 grid md:grid-cols-3 border-t border-white/15">
            {DIFFERENCES.map(({ number, title, text }, index) => (
              <Reveal key={number} delay={index * 0.08} className="h-full">
                <article className="h-full py-8 md:py-10 md:pr-8 border-b md:border-b-0 md:border-r border-white/15 md:mr-8 last:md:border-r-0">
                  <span className="text-xs tracking-[0.2em] text-[#DFCA9D]">{number}</span>
                  <h3 className="mt-6 font-serif text-2xl">{title}</h3>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-300">{text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="work" className="py-24 md:py-36 scroll-mt-28">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <SectionHead eyebrow="What we do" title="Made with care. Built to belong." testid="work-title" />
          <p className="max-w-2xl -mt-7 mb-12 md:mb-16 text-stone-600 leading-relaxed">
            We focus on handcrafted wooden furniture, carved details, and finishes that bring warmth and character to a space.
          </p>
          <div className="grid md:grid-cols-3 border-t border-[#141413]/15">
            {OFFERINGS.map(({ title, text, icon: Icon }, index) => (
              <Reveal key={title} delay={index * 0.08} className="h-full">
                <article className="h-full py-8 md:py-10 md:pr-8 border-b md:border-b-0 md:border-r border-[#141413]/15 md:mr-8 last:md:border-r-0">
                  <Icon className="w-6 h-6 text-[#8C6F38]" strokeWidth={1.4} />
                  <h3 className="mt-7 font-serif text-2xl">{title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-stone-600 max-w-sm">{text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="bg-[#F1EEE7] py-24 md:py-36 scroll-mt-28">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <Reveal>
            <div className="relative aspect-[4/5] max-h-[700px] overflow-hidden bg-[#E4DED2]">
              <img src={BUSINESS_PHOTOS.story} alt="Carved wooden frame displayed in the workshop" loading="lazy" className="w-full h-full object-cover" />
              <p className="absolute bottom-5 left-5 px-4 py-3 bg-[#FAF8F5]/90 font-serif text-lg">Crafted in Jodhpur.</p>
            </div>
          </Reveal>
          <div className="lg:py-10">
            <Reveal><p className="eyebrow mb-6">Our story</p></Reveal>
            <Reveal delay={0.08}>
              <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-tight">
                Furniture made to <em className="font-normal">last.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-8 text-stone-600 leading-relaxed">
                Palace Vintage Crafts is a furniture factory in Jodhpur, Rajasthan, focused on handcrafted wooden furniture and carved woodwork. Our gallery brings together consoles, cabinets, frames, and panels, each with a strong sense of form and detail.
              </p>
              <p className="mt-5 text-stone-600 leading-relaxed">
                We look closely at the whole piece: its proportions, the rhythm of its carved elements, and the finish that brings the wood together. Traditional details are part of the design, not an afterthought.
              </p>
              <p className="mt-5 text-stone-600 leading-relaxed">
                We welcome conversations with architects, interior designers, hospitality teams, and anyone curious about our work. Contact us to ask about the workshop before planning a visit.
              </p>
            </Reveal>
            <Reveal delay={0.24}>
              <a href="#contact" className="mt-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] link-underline">
                Contact the workshop <ArrowUpRight className="w-4 h-4" />
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="gallery" className="py-24 md:py-36 scroll-mt-28">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <SectionHead eyebrow="A glimpse into our world" title="Craft, texture, and time." testid="gallery-title" />
          <p className="max-w-2xl -mt-7 mb-12 md:mb-16 text-stone-600 leading-relaxed">
            Explore carved consoles, cabinets, panels, and frames, with notes on the details that give each piece its character.
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-3 gap-y-10 md:gap-x-5 md:gap-y-14">
            {GALLERY.map((item, index) => (
              <Reveal key={item.label} delay={index * 0.06} className={item.className}>
                <figure>
                  <div className={`${item.aspect} overflow-hidden bg-[#EFEBE3]`}>
                    <img src={item.image} alt={item.alt} loading="lazy" style={item.objectPosition ? { objectPosition: item.objectPosition } : undefined} className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
                  </div>
                  <figcaption className="mt-4">
                    <h3 className="font-serif text-lg sm:text-xl">{item.label}</h3>
                    <p className="mt-1.5 max-w-sm text-xs sm:text-sm leading-relaxed text-stone-500">{item.caption}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <About />
    </>
  );
}
