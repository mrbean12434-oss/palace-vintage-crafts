import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";
import axios from "axios";
import { MaskLines, Reveal } from "./Motion";
import { API } from "../../lib/api";

export const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Collector");
  const [sending, setSending] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Please enter a valid email address.");
    setSending(true);
    try {
      await axios.post(`${API}/subscribers`, { email: email.trim(), role });
      toast.success("You're on the Palace list", { description: `${email.trim()} has been added.` });
      setEmail("");
    } catch {
      toast.error("We couldn't add you just now. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="newsletter" data-testid="newsletter-section" className="bg-[#F5F2EB] py-24 md:py-32 border-t border-[#141413]/10">
      <div className="max-w-[1100px] mx-auto px-5 md:px-10 text-left md:text-center">
        <Reveal><p className="eyebrow mb-6">The Private List</p></Reveal>
        <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.02]">
          <MaskLines lines={["First look at", <em key="e">extraordinary</em>]} inView />
        </h2>
        <Reveal delay={0.15}>
          <p className="mt-6 text-stone-600 max-w-lg md:mx-auto">Be first to hear about new arrivals and private sales.</p>
          <div className="mt-8 flex md:justify-center gap-2">
            {["Collector", "Interior Designer"].map((r) => (
              <button key={r} type="button" data-testid={`newsletter-role-${r.split(" ")[0].toLowerCase()}`} onClick={() => setRole(r)} className={`pill ${role === r ? "pill-active" : ""}`}>{r}</button>
            ))}
          </div>
          <form onSubmit={submit} noValidate className="mt-8 flex max-w-xl md:mx-auto border-b border-[#141413] focus-within:border-[#B89658] transition-colors duration-300">
            <input data-testid="newsletter-email-input" value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Your email address" className="flex-1 bg-transparent py-4 outline-none text-base placeholder:text-stone-500" />
            <button data-testid="newsletter-submit-btn" type="submit" disabled={sending} className="group disabled:opacity-50 flex items-center gap-2 text-xs uppercase tracking-[0.2em] px-2">
              Join <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
};
