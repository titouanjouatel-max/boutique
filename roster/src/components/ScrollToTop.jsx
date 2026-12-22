import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

function decodeHash(hash) {
  const raw = hash.slice(1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "POP") return undefined;
    if (hash) {
      const timer = setTimeout(() => {
        document.getElementById(decodeHash(hash))?.scrollIntoView({ behavior: "smooth" });
      }, 50);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    return undefined;
  }, [pathname, hash, navigationType]);

  return null;
}
