import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../ui/alert-dialon";
import { PieceForm } from "./PieceForm";
import { Pager, ListState, PER_PAGE } from "./Shared";
import { useProducts, useAuthedApi, imgUrl, money, errorText } from "../../lib/api";

const Tag = ({ children, tone = "" }) => <span className={`text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 border ${tone}`}>{children}</span>;

export const PiecesTab = () => {
  const call = useAuthedApi();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null); // a piece, or "new"
  const [removing, setRemoving] = useState(null);
  const query = useProducts({ limit: PER_PAGE, skip: page * PER_PAGE }, { placeholderData: keepPreviousData });
  const items = query.data?.items ?? [];

  const remove = async () => {
    try {
      await call("delete", `/admin/products/${removing.id}`);
      toast.success("Piece removed from the catalog", { description: removing.title });
      if (items.length === 1 && page > 0) setPage(page - 1);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (err) {
      toast.error(errorText(err, "The piece could not be removed. Try again."));
    }
    setRemoving(null);
  };

  return (
    <div data-testid="admin-pieces-tab">
      <div className="flex items-center justify-between gap-4 mb-6">
        <p data-testid="admin-pieces-count" className="text-sm text-stone-600">{query.data ? `${query.data.total} in the catalog` : ""}</p>
        <button data-testid="admin-add-piece-btn" onClick={() => setEditing("new")} className="inline-flex items-center gap-2 px-6 py-3 bg-[#141413] text-[#F5F2EB] text-xs uppercase tracking-[0.2em] hover:bg-[#8C6F38] transition-colors duration-300">
          <Plus className="w-4 h-4" /> Add a piece
        </button>
      </div>
      <ListState query={query} testid="admin-pieces" empty="The catalog is empty. Add your first piece to fill the site." />
      <ul className="border-t border-[#141413]/10">
        {items.map((p) => (
          <li key={p.id} data-testid={`admin-piece-${p.id}`} className="flex items-center gap-4 py-4 border-b border-[#141413]/10">
            <img src={imgUrl(p.images[0])} alt="" className="w-16 h-20 object-cover bg-[#EFEBE3] shrink-0" />
            <div className="min-w-0 flex-1">
              <Link to={`/piece/${p.slug}`} className="block text-sm leading-snug line-clamp-2 hover:text-[#8C6F38] transition-colors duration-200">{p.title}</Link>
              <p className="mt-1 text-xs text-stone-500">{p.category} · {p.sale_price ? `${money(p.sale_price)} (was ${money(p.price)})` : money(p.price)} · {p.images.length} {p.images.length === 1 ? "photo" : "photos"}</p>
              <p className="mt-2 flex flex-wrap gap-2">
                {p.is_sample && <Tag tone="border-[#B89658] text-[#8C6F38]">Sample</Tag>}
                {p.sold && <Tag tone="border-[#141413] bg-[#141413] text-[#F5F2EB]">Sold</Tag>}
                {p.featured && <Tag tone="border-[#141413] text-[#141413]">Featured</Tag>}
                {p.sale_price && <Tag tone="border-[#8C2220] text-[#8C2220]">Sale</Tag>}
              </p>
            </div>
            <button data-testid={`admin-edit-${p.id}`} onClick={() => setEditing(p)} aria-label={`Edit ${p.title}`} className="icon-btn !w-10 !h-10 shrink-0"><Pencil className="w-4 h-4" /></button>
            <button data-testid={`admin-delete-${p.id}`} onClick={() => setRemoving(p)} aria-label={`Delete ${p.title}`} className="icon-btn !w-10 !h-10 shrink-0 hover:!bg-[#8C2220]"><Trash2 className="w-4 h-4" /></button>
          </li>
        ))}
      </ul>
      <Pager page={page} total={query.data?.total ?? 0} onPage={setPage} testid="admin-pieces" />

      {editing && <PieceForm piece={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent data-testid="admin-delete-dialog" className="bg-[#FAF8F5] rounded-none">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl font-normal">Remove this piece?</AlertDialogTitle>
            <AlertDialogDescription>“{removing?.title}” will disappear from the site. Offers already received for it stay in your list.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="admin-delete-cancel" className="rounded-none">Keep it</AlertDialogCancel>
            <AlertDialogAction data-testid="admin-delete-confirm" onClick={remove} className="rounded-none bg-[#8C2220] hover:bg-[#6f1b19]">Remove piece</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
