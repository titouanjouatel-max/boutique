import { translate } from "@/lib/i18n";

export const TRANSLATED_ATTRIBUTES = [
  "placeholder",
  "title",
  "aria-label",
  "aria-description",
  "alt",
];

const originals = new WeakMap();
const skipped = 'script, style, [contenteditable="true"], [translate="no"], .notranslate';

function update(node, key, current, language, write) {
  if (!current?.trim()) return;
  let entries = originals.get(node);
  if (!entries) originals.set(node, (entries = new Map()));

  // Un texte différent du dernier écrit ici vient de React : c'est la nouvelle source.
  const known = entries.get(key);
  const source = known?.output === current ? known.source : current;
  const translated = translate(source, language);
  const output = translated ? source.replace(source.trim(), () => translated) : source;

  entries.set(key, { source, output });
  if (output !== current) write(output);
}

export default function translateDom(node, language) {
  const isElement = node.nodeType === Node.ELEMENT_NODE;
  const element = isElement ? node : node.parentElement;
  if (!element || element.closest(skipped)) return;

  if (node.nodeType === Node.TEXT_NODE) {
    if (element.closest("input, textarea")) return;
    update(node, "text", node.nodeValue, language, (text) => {
      node.nodeValue = text;
    });
    return;
  }
  if (!isElement) return;

  for (const name of TRANSLATED_ATTRIBUTES) {
    update(node, name, node.getAttribute(name), language, (text) => node.setAttribute(name, text));
  }
  // La valeur saisie n'est jamais touchée.
  if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") return;
  for (const child of node.childNodes) translateDom(child, language);
}
