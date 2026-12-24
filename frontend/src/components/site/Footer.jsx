import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";
import { NAV, CONTACT } from "../../data/content";

const MAP = encodeURIComponent(CONTACT.mapQuery);

export const Footer = () => (
  <footer data-testid="main-footer" className="bg-[#121211] text-[#F5F2EB] pt-20 pb-10 overflow-hidden">
    <div className="max-w-[1440px] mx-auto px-5 md:px-10">
      <div className="grid md:grid-cols-12 gap-12">
        <div className="md:col-span-6">
          <Logo light />
          <p className="mt-6 text-sm text-stone-300 max-w-md leading-relaxed">A Jodhpur furniture factory creating handcrafted wooden furniture and distinctive carved details.</p>
          <address data-testid="footer-contact" className="mt-8 not-italic text-sm text-stone-300 space-y-2">
            <p>{CONTACT.address}</p>
            <p><a href={CONTACT.phoneHref} className="hover:text-white transition-colors duration-300">{CONTACT.phone}</a></p>
            <p><a href={`mailto:${CONTACT.email}`} className="hover:text-white transition-colors duration-300 break-all">{CONTACT.email}</a></p>
          </address>
        </div>
        <div className="md:col-span-6 flex flex-col sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#DFCA9D] mb-5">Explore</p>
            <ul className="space-y-3">
              {NAV.map((n) => <li key={n.label}><Link to={n.to} className="text-sm text-stone-300 hover:text-white transition-colors duration-300">{n.label}</Link></li>)}
            </ul>
          </div>
          <Link to="/#contact" className="mt-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#DFCA9D] hover:text-white transition-colors duration-300">
            Visit or contact us <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
      <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-3 text-xs text-stone-400">
        <span>© {new Date().getFullYear()} Palace Vintage Crafts. All rights reserved.</span>
        <a href={`https://www.google.com/maps/dir/?api=1&destination=${MAP}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-white">Jodhpur, Rajasthan <ArrowUpRight className="w-3.5 h-3.5" /></a>
      </div>
    </div>
  </footer>
);
