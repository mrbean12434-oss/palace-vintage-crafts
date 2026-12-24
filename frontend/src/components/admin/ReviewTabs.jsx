import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pager, ListState, PER_PAGE, when, th, td } from "./Shared";
import { useAuthedApi, money, errorText } from "../../lib/api";

const usePaged = (name, url, page) => {
  const call = useAuthedApi();
  return useQuery({
    queryKey: ["admin", name, page],
    queryFn: () => call("get", url, undefined, { params: { limit: PER_PAGE, skip: page * PER_PAGE } }),
    placeholderData: keepPreviousData,
  });
};

export const OffersTab = () => {
  const [page, setPage] = useState(0);
  const query = usePaged("offers", "/admin/offers", page);
  const items = query.data?.items ?? [];
  return (
    <div data-testid="admin-offers-tab">
      <p data-testid="admin-offers-count" className="text-sm text-stone-600 mb-4">{query.data ? `${query.data.total} received, newest first` : ""}</p>
      <ListState query={query} testid="admin-offers" empty="No offers yet. They appear here as soon as a visitor sends one." />
      {items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead><tr className="border-b border-[#141413]/15">{["Received", "Piece", "Offer", "Buyer", "Email", "Phone"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {items.map((o) => (
                <tr key={o.id} data-testid={`admin-offer-${o.id}`} className="border-b border-[#141413]/10">
                  <td className={`${td} whitespace-nowrap text-stone-600`}>{when(o.created_at)}{o.alert === "failed" && <span data-testid={`admin-offer-alert-failed-${o.id}`} className="block text-xs text-[#8C2220]">Alert email not sent</span>}</td>
                  <td className={`${td} max-w-[260px]`}><Link to={`/piece/${o.product_slug}`} className="hover:text-[#8C6F38] transition-colors duration-200">{o.product_title}</Link></td>
                  <td className={`${td} whitespace-nowrap`}><span className="font-serif text-base">{money(o.amount)}</span><span className="block text-xs text-stone-500">ask {money(o.ask_price)}</span></td>
                  <td className={td}>{o.name}</td>
                  <td className={td}><a href={`mailto:${o.email}`} className="underline underline-offset-4 hover:text-[#8C6F38]">{o.email}</a></td>
                  <td className={`${td} whitespace-nowrap`}><a href={`tel:${o.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4 hover:text-[#8C6F38]">{o.phone}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} total={query.data?.total ?? 0} onPage={setPage} testid="admin-offers" />
    </div>
  );
};

export const SignupsTab = () => {
  const [page, setPage] = useState(0);
  const query = usePaged("subscribers", "/admin/subscribers", page);
  const items = query.data?.items ?? [];
  return (
    <div data-testid="admin-signups-tab">
      <p data-testid="admin-signups-count" className="text-sm text-stone-600 mb-4">{query.data ? `${query.data.total} on the list, newest first` : ""}</p>
      <ListState query={query} testid="admin-signups" empty="No signups yet. Emails from the newsletter form appear here." />
      {items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px]">
            <thead><tr className="border-b border-[#141413]/15">{["Email", "Joined as", "Date"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id} data-testid={`admin-signup-${s.id}`} className="border-b border-[#141413]/10">
                  <td className={td}><a href={`mailto:${s.email}`} className="underline underline-offset-4 hover:text-[#8C6F38]">{s.email}</a></td>
                  <td className={td}>{s.role}</td>
                  <td className={`${td} whitespace-nowrap text-stone-600`}>{when(s.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} total={query.data?.total ?? 0} onPage={setPage} testid="admin-signups" />
    </div>
  );
};

export const UsersTab = () => {
  const call = useAuthedApi();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin", "users"], queryFn: () => call("get", "/users") });
  const users = query.data?.users ?? [];

  const setRole = async (user, role) => {
    try {
      await call("patch", `/users/${user.user_id}/role`, { role });
      toast.success("Access updated", { description: `${user.email || "This person"} is now ${role === "admin" ? "an owner" : "a member"}.` });
    } catch (err) {
      const reason = errorText(err, "Access could not be changed. Try again.");
      toast.error(reason === "Keep at least one admin" ? "There must always be at least one owner." : reason);
    }
    queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    queryClient.invalidateQueries({ queryKey: ["me"] });
  };

  return (
    <div data-testid="admin-users-tab">
      <p className="text-sm text-stone-600 mb-4 max-w-xl">Everyone who has signed in. Owners (admin) can manage the catalog and read offers and signups; members cannot open this area.</p>
      {query.isLoading && <p className="py-10 text-sm text-stone-500">Loading…</p>}
      {query.isError && <p data-testid="admin-users-error" className="py-10 text-sm text-[#8C2220]">This list could not be loaded. Refresh the page to try again.</p>}
      <ul className="border-t border-[#141413]/10">
        {users.map((u) => (
          <li key={u.user_id} data-testid={`admin-user-${u.user_id}`} className="flex items-center justify-between gap-4 py-4 border-b border-[#141413]/10">
            <span className="text-sm min-w-0 truncate">{u.email || u.user_id}</span>
            <select data-testid={`admin-user-role-${u.user_id}`} value={u.role} onChange={(e) => setRole(u, e.target.value)} aria-label={`Access for ${u.email || u.user_id}`} className="bg-white border border-[#141413]/20 px-3 py-2 text-sm outline-none focus:border-[#141413]">
              {query.data.roles.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
};
