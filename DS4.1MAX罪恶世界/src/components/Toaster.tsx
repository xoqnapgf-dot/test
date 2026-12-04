import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useDossier } from "@/lib/store";
import { Icon } from "./Icon";

export function Toaster() {
  const { toast, notify } = useDossier();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => notify(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast, notify]);

  return (
    <div className="toast-layer" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {toast?.message && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22 }}
          >
            <span className="toast-mark">
              <Icon name="check" size={12} />
            </span>
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
