export const SUPPORTED_LANGUAGES = ["en", "pl", "szl"];
export const DEFAULT_LANGUAGE = "en";

/**
 * Resolves the requested language from query (?lang=), custom header (X-Lang),
 * or Accept-Language header. Defaults to "en".
 * Also parses ?includeTranslations=true for CMS editing.
 */
export const localeMiddleware = (req, _res, next) => {
  const rawQueryLang = typeof req.query?.lang === "string" ? req.query.lang.trim().toLowerCase() : "";
  const rawHeaderLang = typeof req.headers?.["x-lang"] === "string" ? req.headers["x-lang"].trim().toLowerCase() : "";
  const acceptLang = typeof req.headers?.["accept-language"] === "string"
    ? req.headers["accept-language"].split(",")[0].split("-")[0].trim().toLowerCase()
    : "";

  const candidate = rawQueryLang || rawHeaderLang || acceptLang;
  req.lang = SUPPORTED_LANGUAGES.includes(candidate) ? candidate : DEFAULT_LANGUAGE;
  req.includeTranslations = req.query?.includeTranslations === "true" || req.query?.includeTranslations === "1";

  next();
};
