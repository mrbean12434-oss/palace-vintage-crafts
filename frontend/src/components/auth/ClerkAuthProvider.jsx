import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClerkProvider } from "@clerk/react";

const ClerkAvailabilityContext = createContext(false);
export const useClerkAvailable = () => useContext(ClerkAvailabilityContext);

// Brand Clerk here once: it styles sign-in, sign-up and the user menu.
const appearance = {
  variables: {
    colorPrimary: "#141413",
    colorPrimaryForeground: "#F5F2EB",
    colorBackground: "#FFFFFF",
    colorForeground: "#1A1918",
    colorBorder: "#D9D3C7",
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    borderRadius: "2px",
  },
};

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

// Starts Clerk from the backend's runtime config, so deploy's live keys need no rebuild.
// Must render inside <BrowserRouter> so Clerk navigates without reloading.
export default function ClerkAuthProvider({ children }) {
  const navigate = useNavigate();
  const [config, setConfig] = useState(null);
  const [unavailable, setUnavailable] = useState(false);

  // Retries while the backend restarts (e.g. right after provisioning): the app's
  // Clerk components crash if they ever render without <ClerkProvider>.
  useEffect(() => {
    let cancelled = false;
    if (!BACKEND_URL) {
      setUnavailable(true);
      return () => { cancelled = true; };
    }
    const load = async (attempt = 0) => {
      try {
        const cfg = await (await fetch(`${BACKEND_URL}/api/clerk/config`)).json();
        if (cfg.enabled) return cancelled || setConfig(cfg);
      } catch {}
      if (cancelled) return;
      if (attempt >= 20) return setUnavailable(true);
      setTimeout(() => load(attempt + 1), 1500);
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const app = (
    <ClerkAvailabilityContext.Provider value={Boolean(config)}>
      {children}
    </ClerkAvailabilityContext.Provider>
  );

  if (!config) {
    return (
      <>
        {unavailable && (
          <p role="status" style={{ padding: 12, textAlign: "center" }}>
            {BACKEND_URL
              ? "Sign-in is unavailable right now. Refresh the page to try again."
              : "Shop data and sign-in need a backend. Set REACT_APP_BACKEND_URL in Vercel to your backend's public URL, then redeploy."}
          </p>
        )}
        {app}
      </>
    );
  }

  return (
    <ClerkProvider
      publishableKey={config.publishable_key}
      proxyUrl={config.proxy_url || undefined}
      appearance={appearance}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
      afterSignOutUrl="/"
    >
      {app}
    </ClerkProvider>
  );
}
