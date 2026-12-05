import { createContext, useContext } from "react";

interface CtxShape {
  spoiler: boolean;
  setSpoiler: (v: boolean) => void;
  open: (id: string, shared?: boolean) => void;
}

export const Ctx = createContext<CtxShape>({ spoiler: false, setSpoiler: () => {}, open: () => {} });
export const useCtx = () => useContext(Ctx);
