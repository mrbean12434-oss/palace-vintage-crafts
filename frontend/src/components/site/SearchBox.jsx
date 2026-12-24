import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { keepPreviousData } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useProducts, imgUrl, money, askPrice } from "../../lib/api";

const useDebounced = (value, ms) => {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
};

// Search field that lists matching pieces as the visitor types.
export const SearchBox = ({ testid, placeholder, className = "" }) => {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const q = useDebounced(text.trim(), 180);
  const active = q.length >= 2;
  const { data, isFetching } = useProducts({ q, limit: 6 }, { enabled: active, placeholderData: keepPreviousData });
  const results = active ? data?.items ?? [] : [];

  useEffect(() => { setOpen(false); setText(""); }, [pathname, search]);
  useEffect(() => {
    const away = (e) => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const seeAll = () => text.trim() && navigate(`/shop?q=${encodeURIComponent(text.trim())}`);

  return (
    <div ref={box} className={`relative ${className}`}>
      <form
        role="search"
        onSubmit={(e) => { e.preventDefault(); seeAll(); }}
        className="flex items-center gap-3 border-b border-[#141413]/20 focus-within:border-[#141413] transition-colors duration-300 py-2"
      >
        <Search className="w-4 h-4 text-stone-500 shrink-0" />
        <input
          data-testid={testid}
          value={text}
          onChange={(e) => { setText(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          placeholder={placeholder}
          aria-label="Search the catalog"
          className="bg-transparent outline-none text-sm w-full placeholder:text-stone-500"
        />
        {text && (
          <button type="button" data-testid={`${testid}-clear`} aria-label="Clear search" onClick={() => setText("")} className="text-stone-500 hover:text-[#141413] transition-colors duration-300">
            <X className="w-4 h-4" />
          </button>
        )}
      </form>
      {open && active && (
        <div data-testid={`${testid}-results`} data-lenis-prevent className="absolute left-0 right-0 top-full mt-2 z-50 bg-[#FAF8F5] border border-[#141413]/10 shadow-[0_24px_60px_-20px_rgba(20,20,19,0.35)] max-h-[70vh] overflow-y-auto">
          {results.map((p) => (
            <Link key={p.id} to={`/piece/${p.slug}`} data-testid={`search-result-${p.id}`} className="flex items-center gap-4 p-3 hover:bg-[#141413]/[0.04] transition-colors duration-200">
              <img src={imgUrl(p.images[0])} alt="" className="w-14 h-16 object-cover bg-[#EFEBE3] shrink-0" />
              <span className="min-w-0">
                <span className="block text-sm leading-snug line-clamp-2">{p.title}</span>
                <span className="block text-[11px] uppercase tracking-[0.18em] text-stone-500 mt-1">{p.category} · {money(askPrice(p))}</span>
              </span>
            </Link>
          ))}
          {results.length === 0 && !isFetching && (
            <p data-testid={`${testid}-empty`} className="p-5 text-sm text-stone-600">No pieces match “{q}”. Try a shorter word, such as “table” or “gold”.</p>
          )}
          {results.length > 0 && (
            <button type="button" data-testid={`${testid}-see-all`} onClick={seeAll} className="w-full text-left p-4 border-t border-[#141413]/10 text-xs uppercase tracking-[0.2em] hover:bg-[#141413] hover:text-[#F5F2EB] transition-colors duration-300">
              See all {data.total} results
            </button>
          )}
        </div>
      )}
    </div>
  );
};
