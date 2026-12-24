import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Show, SignIn, SignUp, UserButton } from "@clerk/react";
import { MaskLines } from "../components/site/Motion";
import { PiecesTab } from "../components/admin/PiecesTabs";
import { OffersTab, SignupsTab, UsersTab } from "../components/admin/ReviewTabs";
import { useMe } from "../lib/api";
import { useSeo } from "../hooks/useSeo";
import { useClerkAvailable } from "../components/auth/ClerkAuthProvider";

const TABS = [
  { key: "pieces", label: "Pieces", view: PiecesTab },
  { key: "offers", label: "Offers", view: OffersTab },
  { key: "signups", label: "Signups", view: SignupsTab },
  { key: "users", label: "People", view: UsersTab },
];

const shell = "max-w-[1200px] mx-auto px-5 md:px-10 pt-14 md:pt-20 pb-24 md:pb-32 min-h-[70vh]";

const OwnerArea = () => {
  const { data: me, isLoading, isError } = useMe();
  const [tab, setTab] = useState("pieces");
  const View = TABS.find((t) => t.key === tab).view;

  if (isLoading) return <p className="text-sm text-stone-500">Checking your access…</p>;
  if (isError) return <p data-testid="admin-error" className="text-[#8C2220]">Your access could not be checked. Refresh the page to try again.</p>;
  if (me.role !== "admin") {
    return (
      <div data-testid="admin-not-allowed" className="max-w-md">
        <h1 className="font-serif text-4xl">This area is for the shop owner.</h1>
        <p className="mt-4 text-stone-600">Your account can browse the shop but cannot manage it. If you are the owner, sign out and sign in with the owner email.</p>
        <div className="mt-8 flex items-center gap-5"><UserButton /><Link to="/" className="link-underline text-xs uppercase tracking-[0.2em]">Back to the shop</Link></div>
      </div>
    );
  }
  return (
    <div data-testid="admin-page">
      <p className="eyebrow mb-4">Private</p>
      <h1 className="font-serif text-4xl sm:text-5xl tracking-tight leading-[1.02]"><MaskLines lines={["Owner area"]} /></h1>
      <div role="tablist" className="mt-10 mb-10 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} data-testid={`admin-tab-${t.key}`} onClick={() => setTab(t.key)} className={`pill ${tab === t.key ? "pill-active" : ""}`}>{t.label}</button>
        ))}
      </div>
      <View />
    </div>
  );
};

export default function Admin() {
  useSeo({ title: "Owner area", noindex: true });
  const clerkAvailable = useClerkAvailable();
  return (
    <section className={shell}>
      {clerkAvailable ? (
        <>
          <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
          <Show when="signed-in"><OwnerArea /></Show>
        </>
      ) : (
        <p>Owner tools require a configured backend and sign-in service.</p>
      )}
    </section>
  );
}

const AuthShell = ({ children }) => {
  useSeo({ title: "Owner sign in", noindex: true });
  return <section data-testid="auth-page" className="min-h-[70vh] flex items-center justify-center px-4 py-16">{children}</section>;
};

export const SignInPage = () => {
  const clerkAvailable = useClerkAvailable();
  return (
    <AuthShell>
      {clerkAvailable ? <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp fallbackRedirectUrl="/admin" /> : <p>Sign-in requires a configured backend.</p>}
    </AuthShell>
  );
};

export const SignUpPage = () => {
  const clerkAvailable = useClerkAvailable();
  return (
    <AuthShell>
      {clerkAvailable ? <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" fallbackRedirectUrl="/admin" /> : <p>Sign-up requires a configured backend.</p>}
    </AuthShell>
  );
};
