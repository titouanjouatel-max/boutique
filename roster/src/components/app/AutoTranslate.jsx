import { useLayoutEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { getLanguage, setLanguage } from "@/lib/locale";
import translateDom, { TRANSLATED_ATTRIBUTES } from "@/lib/translateDom";

const OBSERVED = {
  childList: true,
  subtree: true,
  characterData: true,
  attributes: true,
  attributeFilter: TRANSLATED_ATTRIBUTES,
};

/** Traduit le DOM à la volée, portails compris, selon la langue de l'utilisateur. */
export default function AutoTranslate() {
  const { user } = useAuth();

  useLayoutEffect(() => {
    const language = ["en", "fr"].includes(user?.language) ? user.language : getLanguage();
    setLanguage(language);
    translateDom(document.body, language);

    const observer = new MutationObserver((mutations) => {
      // Déconnecté pendant l'écriture : nos propres modifications ne le relancent pas.
      observer.disconnect();
      for (const mutation of mutations) {
        const nodes = mutation.type === "childList" ? mutation.addedNodes : [mutation.target];
        for (const node of nodes) {
          if (node.isConnected) translateDom(node, language);
        }
      }
      observer.observe(document.body, OBSERVED);
    });
    observer.observe(document.body, OBSERVED);
    return () => observer.disconnect();
  }, [user?.language]);

  return null;
}
