import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { useShop } from "../../context/Shop";
import { API, money, askPrice, errorText } from "../../lib/api";

const FIELDS = [
  { key: "name", label: "Your name", type: "text", autoComplete: "name", test: (v) => v.trim().length > 0, hint: "Enter your name." },
  { key: "email", label: "Email", type: "email", autoComplete: "email", test: (v) => /^\S+@\S+\.\S+$/.test(v), hint: "Enter a valid email address." },
  { key: "phone", label: "Phone", type: "tel", autoComplete: "tel", test: (v) => /^\+?[\d\s().-]{7,20}$/.test(v.trim()), hint: "Enter a phone number, such as +1 202 555 0143." },
];
const EMPTY = { name: "", email: "", phone: "" };

export const OfferDialog = () => {
  const { offer: item, setOffer } = useShop();
  const [pct, setPct] = useState(10);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const ask = item ? askPrice(item) : 0;
  const amount = Math.round(ask * (1 - pct / 100));

  const close = () => { setOffer(null); setErrors({}); };

  const send = async (e) => {
    e.preventDefault();
    const found = Object.fromEntries(FIELDS.filter((f) => !f.test(form[f.key])).map((f) => [f.key, f.hint]));
    setErrors(found);
    if (Object.keys(found).length) return;
    setSending(true);
    try {
      await axios.post(`${API}/offers`, { product_id: item.id, amount, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() });
      toast.success("Offer sent", { description: `${money(amount)} for ${item.title}. We'll reply by email or phone.` });
      setForm(EMPTY);
      close();
    } catch (err) {
      toast.error(errorText(err, "Your offer could not be sent. Check your details and try again."));
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={!!item} onOpenChange={(o) => !o && close()}>
      <DialogContent data-testid="offer-dialog" data-lenis-prevent className="bg-[#FAF8F5] rounded-none border-[#141413]/10 sm:max-w-md max-h-[92svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl font-normal">Make an Offer</DialogTitle>
          <DialogDescription className="text-stone-600">{item?.title}</DialogDescription>
        </DialogHeader>
        <div className="flex items-baseline justify-between border-y border-[#141413]/10 py-4">
          <span className="text-xs uppercase tracking-[0.2em] text-stone-500">Current ask</span>
          <span className="font-serif text-lg">{money(ask)}</span>
        </div>
        <div className="flex gap-2">
          {[5, 10, 15].map((p) => (
            <button key={p} type="button" data-testid={`offer-chip-${p}`} aria-pressed={pct === p} onClick={() => setPct(p)} className={`pill flex-1 ${pct === p ? "pill-active" : ""}`}>−{p}%</button>
          ))}
        </div>
        <div className="text-center py-1">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Your offer</p>
          <p data-testid="offer-amount" className="font-serif text-4xl mt-2">{money(amount)}</p>
        </div>
        <form onSubmit={send} noValidate className="space-y-4">
          {FIELDS.map((f) => (
            <label key={f.key} className="block">
              <span className="text-[11px] uppercase tracking-[0.2em] text-stone-500">{f.label}</span>
              <input
                data-testid={`offer-${f.key}-input`}
                type={f.type}
                autoComplete={f.autoComplete}
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                aria-invalid={!!errors[f.key]}
                className={`mt-1 w-full bg-transparent border-b py-2.5 outline-none text-base transition-colors duration-300 focus:border-[#B89658] ${errors[f.key] ? "border-[#8C2220]" : "border-[#141413]/30"}`}
              />
              {errors[f.key] && <span data-testid={`offer-${f.key}-error`} className="mt-1 block text-xs text-[#8C2220]">{errors[f.key]}</span>}
            </label>
          ))}
          <button data-testid="offer-submit-btn" type="submit" disabled={sending} className="w-full py-4 bg-[#141413] text-[#F5F2EB] text-xs uppercase tracking-[0.22em] hover:bg-[#8C6F38] disabled:opacity-60 transition-colors duration-300">
            {sending ? "Sending…" : "Send Offer"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
