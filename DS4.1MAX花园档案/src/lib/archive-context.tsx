import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { EntityKind } from "../data/archive";

export type Bookmark = {
  kind: EntityKind;
  id: string;
  title: string;
  meta: string;
};

type ArchiveContextValue = {
  bookmarks: Bookmark[];
  isBookmarked: (kind: EntityKind, id: string) => boolean;
  toggleBookmark: (item: Bookmark) => void;
  openDossier: (id: string) => void;
  openLocation: (id: string) => void;
  openConcept: (id: string) => void;
  goSection: (id: string) => void;
  navigate: (path: string) => void;
  openPalette: () => void;
  paletteOpen: boolean;
  closePalette: () => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
};

const ArchiveContext = createContext<ArchiveContextValue | null>(null);
const STORAGE_KEY = "garden-archive:sealed:v1";

function readBookmarks(): Bookmark[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

type ArchiveProviderProps = {
  children: ReactNode;
  route: { kind: string; id?: string };
  navigate: (path: string) => void;
};

export function ArchiveProvider({
  children,
  route,
  navigate,
}: ArchiveProviderProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(readBookmarks);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      /* storage may be unavailable in private modes; bookmarks remain in memory */
    }
  }, [bookmarks]);

  const isBookmarked = useCallback(
    (kind: EntityKind, id: string) =>
      bookmarks.some((b) => b.kind === kind && b.id === id),
    [bookmarks]
  );

  const toggleBookmark = useCallback((item: Bookmark) => {
    setBookmarks((current) => {
      const exists = current.some(
        (b) => b.kind === item.kind && b.id === item.id
      );
      if (exists) {
        return current.filter(
          (b) => !(b.kind === item.kind && b.id === item.id)
        );
      }
      return [item, ...current];
    });
  }, []);

  const openDossier = useCallback((id: string) => navigate(`/dossier/${id}`), [navigate]);
  const openLocation = useCallback((id: string) => navigate(`/atlas/${id}`), [navigate]);
  const openConcept = useCallback((id: string) => navigate(`/concept/${id}`), [navigate]);

  const goSection = useCallback(
    (id: string) => {
      setMenuOpen(false);
      if (route.kind !== "home") {
        navigate("/");
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        }, 180);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [navigate, route.kind]
  );

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  const value = useMemo<ArchiveContextValue>(
    () => ({
      bookmarks,
      isBookmarked,
      toggleBookmark,
      openDossier,
      openLocation,
      openConcept,
      goSection,
      navigate,
      openPalette,
      paletteOpen,
      closePalette,
      menuOpen,
      setMenuOpen,
    }),
    [
      bookmarks,
      isBookmarked,
      toggleBookmark,
      openDossier,
      openLocation,
      openConcept,
      goSection,
      navigate,
      openPalette,
      paletteOpen,
      closePalette,
      menuOpen,
    ]
  );

  return (
    <ArchiveContext.Provider value={value}>{children}</ArchiveContext.Provider>
  );
}

export function useArchive() {
  const value = useContext(ArchiveContext);
  if (!value) throw new Error("useArchive must be used inside ArchiveProvider");
  return value;
}
