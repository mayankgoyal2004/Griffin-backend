import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import pl from "./locales/pl.json";
import szl from "./locales/szl.json";

export const SUPPORTED_LANGUAGES = ["en", "pl", "szl"];
export const DEFAULT_LANGUAGE = "en";
export const LANG_STORAGE_KEY = "griffin_lang";

export const LANGUAGE_META = [
  { code: "en", short: "EN", label: "English" },
  { code: "pl", short: "PL", label: "Polski" },
  { code: "szl", short: "SZL", label: "Ślōnsko godka" },
];

export function extractLangFromPath(pathname = "/") {
  const parts = String(pathname).split("/").filter(Boolean);
  if (parts.length > 0 && SUPPORTED_LANGUAGES.includes(parts[0].toLowerCase())) {
    return parts[0].toLowerCase();
  }
  return null;
}

export function stripLangPrefix(pathname = "/") {
  const parts = String(pathname).split("/").filter(Boolean);
  if (parts.length > 0 && SUPPORTED_LANGUAGES.includes(parts[0].toLowerCase())) {
    const rest = parts.slice(1).join("/");
    return rest ? `/${rest}` : "/";
  }
  return pathname || "/";
}

export function buildLocalizedPath(targetPath = "/", lang = i18n.language || DEFAULT_LANGUAGE) {
  const clean = stripLangPrefix(targetPath);
  if (!lang || lang === DEFAULT_LANGUAGE) {
    return clean;
  }
  return clean === "/" ? `/${lang}` : `/${lang}${clean.startsWith("/") ? clean : `/${clean}`}`;
}

function detectInitialLanguage() {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;
  const fromPath = extractLangFromPath(window.location.pathname);
  if (fromPath) return fromPath;
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && SUPPORTED_LANGUAGES.includes(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_LANGUAGE;
}

const initialLng = detectInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    pl: { translation: pl },
    szl: { translation: szl },
  },
  lng: initialLng,
  supportedLngs: SUPPORTED_LANGUAGES,
  fallbackLng: {
    szl: ["pl", "en"],
    pl: ["en"],
    default: ["en"],
  },
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

if (typeof document !== "undefined") {
  document.documentElement.lang = initialLng;
}

export default i18n;
