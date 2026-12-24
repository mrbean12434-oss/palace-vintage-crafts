import { Link } from "react-router-dom";

export const LogoMark = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <path d="M8 26V14a8 8 0 0 1 16 0v12" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <path d="M12 26V15a4 4 0 0 1 8 0v11" fill="none" stroke="#B89658" strokeWidth="1.1" />
    <path d="M16 4.5l1.2 2.4-1.2 1.4-1.2-1.4z" fill="#B89658" />
    <path d="M6 26h20" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const Logo = ({ light = false }) => (
  <Link to="/" data-testid="brand-logo" aria-label="Palace Vintage Crafts home" className={`flex items-center gap-3 ${light ? "text-[#F5F2EB]" : "text-[#141413]"}`}>
    <LogoMark />
    <span className="leading-none">
      <span className="block font-serif text-[22px] tracking-tight">Palace</span>
      <span className="block text-[9.5px] uppercase tracking-[0.34em] mt-1 opacity-80">Vintage Crafts</span>
    </span>
  </Link>
);

