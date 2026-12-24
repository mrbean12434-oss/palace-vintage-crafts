export const PER_PAGE = 20;

export const when = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export const Pager = ({ page, total, onPage, testid }) => {
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  if (pages === 1) return null;
  return (
    <div data-testid={`${testid}-pager`} className="mt-8 flex items-center justify-between text-sm">
      <button data-testid={`${testid}-prev`} disabled={page === 0} onClick={() => onPage(page - 1)} className="pill disabled:opacity-40">Previous</button>
      <span className="text-stone-600">Page {page + 1} of {pages}</span>
      <button data-testid={`${testid}-next`} disabled={page + 1 >= pages} onClick={() => onPage(page + 1)} className="pill disabled:opacity-40">Next</button>
    </div>
  );
};

export const ListState = ({ query, empty, testid }) => {
  if (query.isLoading) return <p className="py-10 text-sm text-stone-500">Loading…</p>;
  if (query.isError) return <p data-testid={`${testid}-error`} className="py-10 text-sm text-[#8C2220]">This list could not be loaded. Refresh the page to try again.</p>;
  if (query.data.total === 0 || query.data.items?.length === 0) return <p data-testid={`${testid}-empty`} className="py-10 text-stone-600">{empty}</p>;
  return null;
};

export const th = "text-left text-[11px] uppercase tracking-[0.18em] text-stone-500 font-medium py-3 pr-6 whitespace-nowrap";
export const td = "py-4 pr-6 align-top text-sm";
