import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { NAV } from "../../data/content";

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname, search, hash]);

  return (
    <>
      <div className="bg-[#141413] text-[#DFCA9D] text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-center py-2.5 px-4">
        Handcrafted wooden furniture · Jodhpur, Rajasthan
      </div>
      <header data-testid="main-header" className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-500 ${scrolled ? "bg-[#FAF8F5]/85 shadow-[0_1px_0_rgba(20,20,19,0.08)]" : "bg-[#FAF8F5]/70"} backdrop-blur-xl`}>
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-[76px] flex items-center gap-6">
          <Logo />
          <nav className="ml-auto hidden md:block">
            <ul className="flex items-center gap-7 lg:gap-9">
              {NAV.map((n) => (
                <li key={n.label}>
                  <Link to={n.to} className="nav-link text-[13px] tracking-wide">{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto md:ml-0 flex items-center gap-2">
            <Link to="/#contact" className="hidden sm:inline-flex items-center gap-2 bg-[#141413] text-[#F5F2EB] px-5 py-3 text-[10px] uppercase tracking-[0.18em] hover:bg-[#8C6F38] transition-colors duration-300">
              Get in touch <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button data-testid="mobile-menu-toggle" onClick={() => setOpen(!open)} className="md:hidden p-2.5" aria-label="Menu" aria-expanded={open}>{open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
          </div>
        </div>
        {open && (
          <nav data-testid="mobile-menu" className="md:hidden border-t border-[#141413]/10 px-5 pb-6 pt-4 space-y-5 bg-[#FAF8F5]">
            {NAV.map((n) => <Link key={n.label} to={n.to} className="block font-serif text-2xl">{n.label}</Link>)}
            <Link to="/#contact" className="inline-flex items-center gap-2 pt-2 text-xs uppercase tracking-[0.18em] text-[#8C6F38]">Get in touch <ArrowUpRight className="w-4 h-4" /></Link>
          </nav>
        )}
      </header>
    </>
  );
};
