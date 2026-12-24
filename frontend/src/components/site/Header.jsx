import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { UserButton } from "@clerk/react";
import { Heart, Menu, ShoppingBag, X } from "lucide-react";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";
import { NAV } from "../../data/content";
import { useShop } from "../../context/Shop";
import { useMe } from "../../lib/api";
import { useClerkAvailable } from "../auth/ClerkAuthProvider";

const OwnerLink = () => {
  const { data: me } = useMe();
  if (me?.role !== "admin") return null;
  return <Link to="/admin" data-testid="header-owner-link" className="hidden sm:block text-xs uppercase tracking-[0.18em] px-3 py-2 text-[#8C6F38] hover:text-[#141413] transition-colors duration-300">Owner area</Link>;
};

export const Header = () => {
  const { favs, setFavsOpen } = useShop();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname, search } = useLocation();
  const clerkAvailable = useClerkAvailable();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname, search]);

  return (
    <>
      <div data-testid="announcement-bar" className="bg-[#141413] text-[#DFCA9D] text-[11px] sm:text-xs tracking-[0.18em] uppercase text-center py-2.5 px-4">
        The Year-End Sale — save on selected pieces · <Link to="/shop?sale=1" data-testid="announcement-sale-link" className="underline underline-offset-4 hover:text-white transition-colors duration-300">Shop Now</Link>
      </div>
      <header data-testid="main-header" className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-500 ${scrolled ? "bg-[#FAF8F5]/85 shadow-[0_1px_0_rgba(20,20,19,0.08)]" : "bg-[#FAF8F5]/70"} backdrop-blur-xl`}>
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-[72px] flex items-center gap-6">
          <Logo />
          <SearchBox testid="header-search-input" placeholder="Search furniture, doors, jewelry, art & more" className="hidden md:block flex-1 max-w-xl mx-auto" />
          <div className="ml-auto md:ml-0 flex items-center gap-1 sm:gap-2">
            <button data-testid="header-trade-btn" className="hidden lg:block text-xs uppercase tracking-[0.18em] px-4 py-2 hover:text-[#8C6F38] transition-colors duration-300">Trade</button>
            {clerkAvailable && <OwnerLink />}
            <button data-testid="header-favorites-btn" onClick={() => setFavsOpen(true)} className="relative p-2.5 rounded-full hover:bg-[#141413]/5 transition-colors duration-300" aria-label={`Favourites, ${favs.length} saved`}>
              <Heart className="w-[18px] h-[18px]" />
              {favs.length > 0 && <span data-testid="favorites-count" className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#B89658] text-[9px] text-white grid place-items-center">{favs.length}</span>}
            </button>
            {clerkAvailable && <span data-testid="header-user-menu" className="px-1.5 grid place-items-center"><UserButton /></span>}
            <button data-testid="header-bag-btn" className="p-2.5 rounded-full hover:bg-[#141413]/5 transition-colors duration-300" aria-label="Bag"><ShoppingBag className="w-[18px] h-[18px]" /></button>
            <button data-testid="mobile-menu-toggle" onClick={() => setOpen(!open)} className="md:hidden p-2.5" aria-label="Menu" aria-expanded={open}>{open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
          </div>
        </div>
        <nav className="hidden md:block border-t border-[#141413]/[0.06]">
          <ul className="max-w-[1440px] mx-auto px-10 flex justify-center gap-8 lg:gap-10 h-11 items-center">
            {NAV.map((n) => (
              <li key={n.label}>
                <Link to={n.to} data-testid={`nav-${n.label.toLowerCase().replace(/[^a-z]+/g, "-")}`} className={`nav-link text-[13px] tracking-wide ${n.label === "Sale" ? "text-[#8C2220]" : ""}`}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        {open && (
          <div data-testid="mobile-menu" className="md:hidden border-t border-[#141413]/10 px-5 pb-6 pt-4 space-y-4 bg-[#FAF8F5]">
            <SearchBox testid="mobile-search-input" placeholder="Search the catalog" />
            {NAV.map((n) => <Link key={n.label} to={n.to} data-testid={`mobile-nav-${n.label.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="block font-serif text-2xl">{n.label}</Link>)}
            {clerkAvailable && <Link to="/admin" data-testid="mobile-owner-link" className="block text-xs uppercase tracking-[0.18em] text-[#8C6F38] pt-2">Owner area</Link>}
          </div>
        )}
      </header>
    </>
  );
};
