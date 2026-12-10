import { Globe } from "lucide-react";

export const CMS_LANGUAGES = [
  { code: "en", short: "EN", label: "English (Default)" },
  { code: "pl", short: "PL", label: "Polski" },
  { code: "szl", short: "SZL", label: "Ślōnsko godka" },
];

function hasTranslations(bucket) {
  if (!bucket || typeof bucket !== "object") return false;
  return Object.values(bucket).some((val) => {
    if (typeof val === "string") return val.trim().length > 0;
    if (Array.isArray(val)) return val.length > 0;
    if (val && typeof val === "object") return hasTranslations(val);
    return false;
  });
}

/**
 * Reads a field for the active CMS language.
 * For `en`, reads from the root form object; for `pl`/`szl`, reads from `form.translations[lang]`.
 */
export function getLocalizedField(form, activeLang, key, altKey) {
  if (!form) return "";
  if (activeLang === "en") {
    return form[key] ?? (altKey ? form[altKey] : undefined) ?? "";
  }
  const bucket = form.translations?.[activeLang] || {};
  return bucket[key] ?? (altKey ? bucket[altKey] : undefined) ?? "";
}

/**
 * Returns an updated form state object with the localized field written
 * to either the root object (`en`) or `form.translations[activeLang]` (`pl`/`szl`).
 */
export function updateLocalizedForm(prev, activeLang, key, value, altKey) {
  if (activeLang === "en") {
    const next = { ...prev, [key]: value };
    if (altKey) next[altKey] = value;
    return next;
  }
  const translations = { ...(prev.translations || {}) };
  const bucket = { ...(translations[activeLang] || {}), [key]: value };
  if (altKey) bucket[altKey] = value;
  translations[activeLang] = bucket;
  return { ...prev, translations };
}

export default function LanguageTabs({ activeLang, onChange, translations = {} }) {
  return (
    <div className="mb-4 rounded-xl border border-amber-200/80 bg-white p-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
          <Globe className="h-4 w-4 text-amber-600" />
          <span>Editing Language:</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {CMS_LANGUAGES.map((lang) => {
            const active = activeLang === lang.code;
            const populated = lang.code === "en" || hasTranslations(translations?.[lang.code]);
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChange(lang.code)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-xs"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    populated ? (active ? "bg-amber-400" : "bg-emerald-500") : "bg-slate-300"
                  }`}
                  title={populated ? "Has content" : "Not translated yet"}
                />
                <span>{lang.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeLang !== "en" && (
        <p className="mt-2.5 rounded-md bg-amber-50/80 px-3 py-1.5 text-[11px] text-amber-900 border border-amber-200/60">
          You are editing the <strong>{CMS_LANGUAGES.find((l) => l.code === activeLang)?.label}</strong> translation.
          Leave any field blank to fall back automatically ({activeLang === "szl" ? "SZL → PL → EN" : "PL → EN"}).
          Images, slugs, display order, and publish toggles remain shared across all languages.
        </p>
      )}
    </div>
  );
}
