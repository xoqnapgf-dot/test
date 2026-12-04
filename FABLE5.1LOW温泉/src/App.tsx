import { useEffect } from "react";
import { Scene } from "./three/Scene";
import { UI } from "./ui/UI";
import { useStore } from "./store";

export default function App() {
  const setError = useStore((s) => s.setError);
  useEffect(() => {
    const onErr = (e: ErrorEvent) => { if (/WebGL|shader|THREE/i.test(e.message)) setError(e.message); };
    window.addEventListener("error", onErr);
    return () => window.removeEventListener("error", onErr);
  }, [setError]);
  return (
    <>
      <Scene />
      <UI />
    </>
  );
}
