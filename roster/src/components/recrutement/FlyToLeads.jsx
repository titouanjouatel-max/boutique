import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Contact } from "lucide-react";

const HIGHLIGHT = ["ring-2", "ring-primary"];
const DURATION_MS = 850;

/** Pastille qui vole du bouton « + » vers l'entrée de navigation des leads, si elle existe. */
export default function FlyToLeads({ flight, onDone }) {
  const [target, setTarget] = useState(null);

  useEffect(() => {
    if (!flight) return undefined;
    const element = document.querySelector("[data-nav-leads]");
    if (element) {
      const rect = element.getBoundingClientRect();
      setTarget({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      element.classList.add(...HIGHLIGHT);
    }
    const timer = setTimeout(onDone, DURATION_MS);
    return () => {
      clearTimeout(timer);
      element?.classList.remove(...HIGHLIGHT);
      setTarget(null);
    };
  }, [flight, onDone]);

  if (!flight || !target) return null;

  return (
    <motion.div
      key={flight.id}
      initial={{ x: flight.x, y: flight.y, scale: 1, opacity: 1 }}
      animate={{ x: target.x, y: target.y, scale: 0.4, opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="fixed left-0 top-0 z-50 pointer-events-none inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs text-primary-foreground shadow-lg"
    >
      <Contact className="w-3 h-3" />
      {`@${flight.username}`}
    </motion.div>
  );
}
