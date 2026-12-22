import { useSyncExternalStore } from "react";
import { enUS, fr } from "date-fns/locale";

const STORAGE_KEY = "roster-language";
const CHANGE_EVENT = "roster-language-change";

let language = localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "fr";

export function getLanguage() {
  return language;
}

export function getLocale() {
  return language === "en" ? "en-US" : "fr-FR";
}

export function getDateLocale() {
  return language === "en" ? enUS : fr;
}

export function setLanguage(value) {
  const next = value === "en" ? "en" : "fr";
  const changed = next !== language;
  language = next;
  localStorage.setItem(STORAGE_KEY, next);
  document.documentElement.lang = next;
  if (changed) window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  return () => window.removeEventListener(CHANGE_EVENT, callback);
}

export function useLocale() {
  return useSyncExternalStore(subscribe, getLocale, () => "fr-FR");
}
