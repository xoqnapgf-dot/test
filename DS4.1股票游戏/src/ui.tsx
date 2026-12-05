import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { OrderSide } from "./lib/types";

export type RouteName = "dashboard" | "market" | "portfolio" | "news" | "academy" | "tournament" | "stock";

interface UiContextValue {
  route: RouteName;
  code: string | null;
  navigate: (route: string) => void;
  order: { code: string; side: OrderSide } | null;
  openOrder: (code: string, side: OrderSide) => void;
  closeOrder: () => void;
  settingsOpen: boolean;
  setSettingsOpen: (v: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
}

const UiContext = createContext<UiContextValue | null>(null);

function parseHash(): { route: RouteName; code: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [route, code] = raw.split("/");
  const allowed: RouteName[] = ["dashboard", "market", "portfolio", "news", "academy", "tournament", "stock"];
  if (route === "stock" && code) return { route: "stock", code };
  if (allowed.includes(route as RouteName) && route !== "stock") return { route: route as RouteName, code: null };
  return { route: "dashboard", code: null };
}

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [loc, setLoc] = useState(() => parseHash());
  const [order, setOrder] = useState<{ code: string; side: OrderSide } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!window.location.hash) window.history.replaceState(null, "", "#/dashboard");
    const onChange = () => {
      setLoc(parseHash());
      window.scrollTo({ top: 0, behavior: "auto" });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = useCallback((route: string) => {
    const next = route.startsWith("#") ? route : "#/" + route.replace(/^\//, "");
    if (window.location.hash === next) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.location.hash = next;
    }
    setMenuOpen(false);
  }, []);

  const openOrder = useCallback((code: string, side: OrderSide) => setOrder({ code, side }), []);
  const closeOrder = useCallback(() => setOrder(null), []);

  const value = useMemo(
    () => ({
      route: loc.route,
      code: loc.code,
      navigate,
      order,
      openOrder,
      closeOrder,
      settingsOpen,
      setSettingsOpen,
      menuOpen,
      setMenuOpen,
    }),
    [loc, navigate, order, openOrder, closeOrder, settingsOpen, menuOpen]
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi must be used within UiProvider");
  return ctx;
}
