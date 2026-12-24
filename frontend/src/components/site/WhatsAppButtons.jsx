import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { CONTACT } from "../../data/content";

const HREF = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Hello Palace Vintage Crafts, I have a question.")}`;
const HIDDEN = ["/admin", "/sign-in", "/sign-up"];

// Stays in the corner of every public page. Bottom-left, so it never covers the notices on the right.
export const WhatsAppButton = () => {
  const { pathname } = useLocation();
  if (HIDDEN.some((p) => pathname.startsWith(p))) return null;
  return (
    <a
      href={HREF}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="floating-whatsapp-btn"
      aria-label="Message Palace Vintage Crafts on WhatsApp"
      className="group fixed left-4 bottom-4 sm:left-6 sm:bottom-6 z-40 flex items-center h-14 rounded-full bg-[#1F7A4D] text-white shadow-[0_12px_30px_-10px_rgba(20,20,19,0.6)] transition-[background-color,transform] duration-300 hover:bg-[#17603c] hover:-translate-y-0.5"
    >
      <span className="w-14 h-14 grid place-items-center shrink-0"><MessageCircle className="w-6 h-6" /></span>
      <span className="hidden sm:block max-w-0 overflow-hidden whitespace-nowrap text-xs uppercase tracking-[0.18em] transition-[max-width,padding] duration-500 group-hover:max-w-[200px] group-hover:pr-6 group-focus-visible:max-w-[200px] group-focus-visible:pr-6">Chat with us</span>
    </a>
  );
};
