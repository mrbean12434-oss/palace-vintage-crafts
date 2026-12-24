import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { PhotoPicker } from "./PhotoPicker";
import { API, useAuthedApi, errorText } from "../../lib/api";

const pad = (n) => String(n).padStart(2, "0");
const toLocalInput = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const start = (p) => ({
  title: p?.title ?? "", category: p?.category ?? "", origin: p?.origin ?? "", dealer: p?.dealer ?? "",
  price: p?.price ?? "", sale_price: p?.sale_price ?? "", sale_ends_at: toLocalInput(p?.sale_ends_at),
  dimensions: p?.dimensions ?? "", material: p?.material ?? "", condition: p?.condition ?? "",
  description: p?.description ?? "", featured: p?.featured ?? false, sold: p?.sold ?? false, images: p?.images ?? [],
});

const check = (f) => {
  if (!f.title.trim()) return "Give the piece a title.";
  if (!f.category) return "Choose a category.";
  if (!(Number(f.price) > 0)) return "Enter a price above zero.";
  if (f.sale_price !== "" && !(Number(f.sale_price) > 0 && Number(f.sale_price) < Number(f.price))) return "The sale price must be lower than the price.";
  if (f.images.length === 0) return "Add at least one photo.";
  return "";
};

const input = "mt-1 w-full bg-white border border-[#141413]/20 px-3 py-2.5 text-base outline-none focus:border-[#141413] transition-colors duration-200";
const Field = ({ label, children, className = "" }) => (
  <label className={`block ${className}`}><span className="text-[11px] uppercase tracking-[0.18em] text-stone-600">{label}</span>{children}</label>
);

// Add a new piece, or edit the one passed in.
export const PieceForm = ({ piece, onClose }) => {
  const call = useAuthedApi();
  const queryClient = useQueryClient();
  const [f, setF] = useState(() => start(piece));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: async () => (await axios.get(`${API}/categories`)).data, staleTime: Infinity });
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const problem = check(f);
    setError(problem);
    if (problem) return;
    setSaving(true);
    const body = {
      ...f, price: Number(f.price),
      sale_price: f.sale_price === "" ? null : Number(f.sale_price),
      sale_ends_at: f.sale_price !== "" && f.sale_ends_at ? new Date(f.sale_ends_at).toISOString() : null,
    };
    try {
      await (piece ? call("put", `/admin/products/${piece.id}`, body) : call("post", "/admin/products", body));
      await Promise.all([queryClient.invalidateQueries({ queryKey: ["products"] }), queryClient.invalidateQueries({ queryKey: ["product"] })]);
      toast.success(piece ? "Piece updated" : "Piece added to the catalog", { description: body.title });
      onClose();
    } catch (err) {
      setError(errorText(err, "The piece could not be saved. Try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !saving && !uploading && onClose()}>
      <DialogContent data-testid="piece-form-dialog" data-lenis-prevent className="bg-[#FAF8F5] rounded-none border-[#141413]/10 sm:max-w-2xl max-h-[92svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl font-normal">{piece ? "Edit piece" : "Add a piece"}</DialogTitle>
          <DialogDescription className="text-stone-600">Prices are in Indian rupees (₹). Visitors see the piece as soon as you save.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} noValidate className="grid sm:grid-cols-2 gap-4">
          <Field label="Title" className="sm:col-span-2"><input data-testid="piece-title-input" value={f.title} onChange={set("title")} maxLength={160} className={input} /></Field>
          <Field label="Category">
            <select data-testid="piece-category-select" value={f.category} onChange={set("category")} className={input}>
              <option value="">Choose…</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Origin or period (optional)"><input data-testid="piece-origin-input" value={f.origin} onChange={set("origin")} maxLength={120} placeholder="e.g. France, c. 1920" className={input} /></Field>
          <Field label="Price (₹)"><input data-testid="piece-price-input" type="number" min="0" step="any" inputMode="decimal" value={f.price} onChange={set("price")} className={input} /></Field>
          <Field label="Sale price in ₹ (optional)"><input data-testid="piece-sale-price-input" type="number" min="0" step="any" inputMode="decimal" value={f.sale_price} onChange={set("sale_price")} className={input} /></Field>
          <Field label="Sale ends (optional)"><input data-testid="piece-sale-ends-input" type="datetime-local" disabled={f.sale_price === ""} value={f.sale_ends_at} onChange={set("sale_ends_at")} className={`${input} disabled:opacity-50`} /></Field>
          <Field label="Maker or source (optional)"><input data-testid="piece-dealer-input" value={f.dealer} onChange={set("dealer")} maxLength={120} className={input} /></Field>
          <Field label="Size (optional)"><input data-testid="piece-dimensions-input" value={f.dimensions} onChange={set("dimensions")} maxLength={120} placeholder="e.g. 210 × 120 × 6 cm" className={input} /></Field>
          <Field label="Material (optional)"><input data-testid="piece-material-input" value={f.material} onChange={set("material")} maxLength={120} placeholder="e.g. Teak wood, iron" className={input} /></Field>
          <Field label="Condition (optional)" className="sm:col-span-2"><input data-testid="piece-condition-input" value={f.condition} onChange={set("condition")} maxLength={120} placeholder="e.g. Good, original finish, minor wear" className={input} /></Field>
          <Field label="Description" className="sm:col-span-2"><textarea data-testid="piece-description-input" rows={4} value={f.description} onChange={set("description")} maxLength={4000} placeholder="The story of the piece" className={input} /></Field>
          <div className="sm:col-span-2">
            <span className="text-[11px] uppercase tracking-[0.18em] text-stone-600">Photos</span>
            <div className="mt-2"><PhotoPicker images={f.images} onBusy={setUploading} onChange={(update) => setF((prev) => ({ ...prev, images: update(prev.images) }))} /></div>
          </div>
          <label className="sm:col-span-2 flex items-start gap-3 cursor-pointer">
            <input data-testid="piece-featured-checkbox" type="checkbox" checked={f.featured} onChange={(e) => setF({ ...f, featured: e.target.checked })} className="mt-1 w-4 h-4 accent-[#141413]" />
            <span className="text-sm">Feature on the home page <span className="block text-xs text-stone-500">Shown in “Your Daily Edit”. Only one piece is featured at a time.</span></span>
          </label>
          <label className="sm:col-span-2 flex items-start gap-3 cursor-pointer">
            <input data-testid="piece-sold-checkbox" type="checkbox" checked={f.sold} onChange={(e) => setF({ ...f, sold: e.target.checked })} className="mt-1 w-4 h-4 accent-[#141413]" />
            <span className="text-sm">Mark as sold <span className="block text-xs text-stone-500">The piece stays on the site with a “Sold” label and can no longer receive offers.</span></span>
          </label>
          {error && <p data-testid="piece-form-error" role="alert" className="sm:col-span-2 text-sm text-[#8C2220]">{error}</p>}
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" data-testid="piece-cancel-btn" onClick={onClose} disabled={saving || uploading} className="pill !px-6 disabled:opacity-50">Cancel</button>
            <button type="submit" data-testid="piece-save-btn" disabled={saving || uploading} className="px-8 py-3 bg-[#141413] text-[#F5F2EB] text-xs uppercase tracking-[0.2em] hover:bg-[#8C6F38] disabled:opacity-60 transition-colors duration-300">{saving ? "Saving…" : uploading ? "Uploading photos…" : "Save piece"}</button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
