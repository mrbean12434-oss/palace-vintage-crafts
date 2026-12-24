import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { MaskLines, Reveal } from "./Motion";
import { CONTACT } from "../../data/content";

const MAP = encodeURIComponent(CONTACT.mapQuery);
const WHATSAPP = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Hello Palace Vintage Crafts, I have a question about your furniture.")}`;

const ROWS = [
  { icon: MapPin, label: "Address", value: CONTACT.address, testid: "about-address" },
  { icon: Phone, label: "Phone", value: CONTACT.phone, href: CONTACT.phoneHref, testid: "about-phone" },
  { icon: Mail, label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}`, testid: "about-email" },
];

export const About = () => (
  <section id="contact" data-testid="about-section" className="py-24 md:py-36 border-t border-[#141413]/10 scroll-mt-28">
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-12 lg:gap-20">
      <div className="lg:col-span-6">
        <Reveal><p className="eyebrow mb-6">Visit & contact</p></Reveal>
        <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.02]">
          <MaskLines lines={["We'd love to", <em key="e">hear from you.</em>]} inView />
        </h2>
        <Reveal delay={0.15}>
          <p className="mt-8 text-stone-600 leading-relaxed max-w-md">Whether you are a designer, hospitality team, or simply curious about our work, call or message us. Please contact us to ask about a workshop visit before travelling.</p>
        </Reveal>
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#1F7A4D] px-6 py-4 text-xs uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#17603c]">
          <MessageCircle className="w-4 h-4" />
          Message us on WhatsApp
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
      <Reveal delay={0.2} className="lg:col-span-6">
        <dl className="border-t border-[#141413]/15">
          {ROWS.map(({ icon: Icon, label, value, href, testid }) => (
            <div key={label} className="flex items-start gap-5 py-6 border-b border-[#141413]/15">
              <Icon className="w-5 h-5 mt-1 text-[#8C6F38] shrink-0" />
              <div className="min-w-0">
                <dt className="text-[11px] uppercase tracking-[0.2em] text-stone-500">{label}</dt>
                <dd data-testid={testid} className="mt-2 font-serif text-xl sm:text-2xl break-words">
                  {href ? <a href={href} className="hover:text-[#8C6F38] transition-colors duration-300">{value}</a> : value}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </Reveal>
      <Reveal delay={0.1} className="lg:col-span-12">
        <div className="relative aspect-[4/3] sm:aspect-[21/9] overflow-hidden bg-[#EFEBE3] border border-[#141413]/10">
          <iframe
            data-testid="about-map"
            title="Map search for Palace Vintage Crafts near Junavo Ki Dhani, Basni Phase 1"
            src={`https://www.google.com/maps?q=${MAP}&z=15&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 w-full h-full border-0 grayscale-[0.35] contrast-[1.05]"
          />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-stone-500">Map results may show the surrounding area. Please call to confirm the exact workshop entrance before visiting.</p>
        <a href={`https://www.google.com/maps/dir/?api=1&destination=${MAP}`} target="_blank" rel="noopener noreferrer" data-testid="about-directions-link" className="mt-6 inline-flex items-center gap-2 px-7 py-4 bg-[#141413] text-[#F5F2EB] text-xs uppercase tracking-[0.2em] hover:bg-[#8C6F38] transition-colors duration-300">
          Get directions <ArrowUpRight className="w-4 h-4" />
        </a>
      </Reveal>
    </div>
  </section>
);
