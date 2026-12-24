import { Link } from "react-router-dom";
import { useSeo } from "../hooks/useSeo";

export default function NotFound() {
  useSeo({ title: "Page not found", noindex: true });
  return (
    <section data-testid="not-found-page" className="max-w-[1440px] mx-auto px-5 md:px-10 py-28 min-h-[60vh]">
      <p className="eyebrow mb-4">404</p>
      <h1 className="font-serif text-4xl sm:text-5xl tracking-tight">This page does not exist.</h1>
      <p className="mt-4 text-stone-600">The address may be mistyped, or the page has moved.</p>
      <Link to="/" data-testid="not-found-home-link" className="mt-8 inline-block link-underline text-xs uppercase tracking-[0.2em]">Return to the homepage</Link>
    </section>
  );
}
