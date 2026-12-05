import { useEffect } from "react";
import Home from "./Home";
import Reader from "./Reader";
import { NotesPage, YuluPage } from "./Pages";
import { injectFonts, usePrefs, useRoute } from "./lib";

export default function App() {
  const route = useRoute();
  const [prefs, setPrefs] = usePrefs();

  useEffect(() => { injectFonts(); }, []);
  useEffect(() => {
    if (route.name === "home") document.title = "白紙本 · 一部世界线小说";
  }, [route]);

  return (
    <div className="grain min-h-screen">
      {route.name === "home" && <Home key="home" />}
      {route.name === "read" && <Reader key="read" id={route.id} prefs={prefs} setPrefs={setPrefs} />}
      {route.name === "yulu" && <YuluPage key="yulu" />}
      {route.name === "notes" && <NotesPage key="notes" />}
    </div>
  );
}
