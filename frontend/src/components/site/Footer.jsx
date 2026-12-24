import { Link } from "react-router-dom";
import { Logo } from "./Logo";
import { NAV, CONTACT } from "../../data/content";

const COLS = {
  Trade: ["Trade Program", "Sell on Palace", "Dealer Resources", "Shipping Partners"],
  About: ["The Journal", "Careers", "Press"],
  Help: ["Purchase Protection", "Contact Concierge", "Returns", "FAQ"],
};

export const Footer = () => (
  <footer data-testid="main-footer" className="bg-[#121211] text-[#F5F2EB] pt-20 pb-24 sm:pb-10 overflow-hidden">
    <div className="max-w-[1440px] mx-auto px-5 md:px-10">
      <div className="grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4">
          <Logo light />
          <p className="mt-6 text-sm text-stone-300 max-w-xs leading-relaxed">Antique, vintage and rare design from trusted dealers worldwide.</p>
          <address data-testid="footer-contact" className="mt-8 not-italic text-sm text-stone-300 space-y-2">
            <p>{CONTACT.address}</p>
            <p><a href={CONTACT.phoneHref} className="hover:text-white transition-colors duration-300">{CONTACT.phone}</a></p>
            <p><a href={`mailto:${CONTACT.email}`} className="hover:text-white transition-colors duration-300 break-all">{CONTACT.email}</a></p>
          </address>
        </div>
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-5 gap-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#DFCA9D] mb-5">Shop</p>
            <ul className="space-y-3">
              {NAV.map((n) => <li key={n.label}><Link to={n.to} data-testid={`footer-shop-${n.label.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="text-sm text-stone-300 hover:text-white transition-colors duration-300">{n.label}</Link></li>)}
            </ul>
          </div>
          <div className="order-last sm:order-none">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#DFCA9D] mb-5">Company</p>
            <ul className="space-y-3">
              <li><Link to="/#about" data-testid="footer-about-link" className="text-sm text-stone-300 hover:text-white transition-colors duration-300">About us</Link></li>
              <li><Link to="/#about" data-testid="footer-contact-link" className="text-sm text-stone-300 hover:text-white transition-colors duration-300">Contact</Link></li>
            </ul>
          </div>
          {Object.entries(COLS).map(([h, links]) => (
            <div key={h}>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#DFCA9D] mb-5">{h}</p>
              <ul className="space-y-3">
                {links.map((l) => <li key={l}><a href="#top" className="text-sm text-stone-300 hover:text-white transition-colors duration-300">{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <p aria-hidden="true" className="mt-20 font-serif text-[17vw] leading-[0.8] tracking-[-0.04em] text-[#F5F2EB]/[0.06] select-none whitespace-nowrap">Palace</p>
      <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-3 text-xs text-stone-400">
        <span>© {new Date().getFullYear()} Palace Vintage Crafts. All rights reserved.</span>
        <span className="flex gap-6"><Link to="/admin" data-testid="footer-owner-link" className="hover:text-white">Owner sign in</Link><a href="#top" className="hover:text-white">Privacy</a><a href="#top" className="hover:text-white">Terms</a></span>
      </div>
    </div>
  </footer>
);
