# Griffin Construction — Multilingual Implementation Plan (`en`, `pl`, `szl`)

Complete architecture, implementation flow, edge-case handling, and phased execution plan for supporting **English (`en`)**, **Polish (`pl`)**, and **Upper Silesian / *Ślōnsko godka* (`szl`)** across the **Backend**, **PostgreSQL / Prisma**, **Dashboard CMS**, and **Frontend Website**.

---

## 1. Language Standards & Fallback Hierarchy

| Language | Code | Native Display Label | Fallback Chain |
| :--- | :--- | :--- | :--- |
| **English** | `en` | English | Default (`en`) |
| **Polish** | `pl` | Polski | `pl` → `en` |
| **Upper Silesian** | `szl` *(ISO 639-3)* | Ślōnsko godka | `szl` → `pl` → `en` |

### Why `szl` → `pl` → `en` Fallback?
Upper Silesian (*Ślōnsko godka*) is closely related to Polish (~80%+ shared vocabulary and grammar). If a newly published blog post, project, or CMS section has not yet been translated into `szl`, falling back to `pl` before `en` ensures Silesian visitors experience a natural, readable page rather than sudden English blocks.

---

## 2. Two Layers of Translation

All text across the platform falls into two distinct layers:

1. **Static UI Chrome (Frontend Codebase)**
   - Navigation items, buttons (*"Get a Quote"*, *"Learn More"*, *"Read More"*), form labels/placeholders, validation messages, modals (`QuoteModal.jsx`, `ProjectDetailModal.jsx`, `ServiceDetailModal.jsx`), empty/loading states, and static service detail template labels (`SERVICES_CONFIG` in `Frontend/src/components/ServicesPage.jsx`).
   - **Technology**: `i18next` + `react-i18next` with static JSON locale dictionaries (`en.json`, `pl.json`, `szl.json`).

2. **Dynamic CMS Content (PostgreSQL via Backend + Dashboard)**
   - `WebsitePage` (`heading`, `subtitle`, `description`, `ctaText`, `seoTitle`, `seoDescription`, `sections`, `stats`, `advantages`)
   - `Service` (`title`, `shortDescription`, `fullDescription`, `keyFeatures`)
   - `Project` (`title`, `location`, `shortDescription`, `fullDescription`, `highlights`, `specs`)
   - `BlogPost` (`title`, `excerpt`, `content`, `category`, `tags`)
   - `TeamMember` (`designation`, `shortBio`, `detailedBio`, `skills`)
   - `SiteSettings` (`tagline`, `companyDescription`, `headerCtaText`, `footerDescription`, `copyrightText`, `workingHours`, `address`)
   - **Technology**: A `translations` `Json` column on each translatable Prisma model + `?lang=` API resolution.

---

## 3. Database & Backend Architecture (`Backend/`)

### 3.1 Prisma Schema Update (`Backend/prisma/schema.prisma`)
Instead of creating separate translation tables or multiplying columns (`titleEn`, `titlePl`, `titleSzl`), add a single `translations Json? @default("{}")` column to each translatable model:
- `WebsitePage`
- `Service`
- `Project`
- `BlogPost`
- `TeamMember`
- `SiteSettings`
- *(Optional on `ContactInquiry`)*: `language String? @default("en")` so staff know which language a visitor used when submitting an inquiry.

#### Example `translations` JSON Structure
Existing columns remain the **English (`en`)** base values so zero existing queries or records break:

```json
{
  "pl": {
    "title": "Rozwój Nieruchomości",
    "shortDescription": "Kompleksowe inwestycje mieszkaniowe i komercyjne...",
    "fullDescription": "...",
    "keyFeatures": [
      "Kompleksowe osiedla mieszkaniowe i obiekty komercyjne",
      "Analiza gruntów i pozwolenia budowlane"
    ]
  },
  "szl": {
    "title": "Rozwōj Niyruchōmości",
    "shortDescription": "Kōmpleksowe inwestycyje miyszkaniowe i kōmercyjne...",
    "fullDescription": "...",
    "keyFeatures": [
      "Miyszkaniowe kōmpleksy i ôbiekty kōmercyjne",
      "Analiza grōntōw i zezwŏlynia"
    ]
  }
}
```

### 3.2 Locale Middleware (`Backend/src/middlewares/locale.middleware.js`)
Create a lightweight Express middleware registered globally in `Backend/src/app.js`:
- Reads language from `req.query.lang`, `req.headers["x-lang"]`, or `Accept-Language`.
- Normalizes and validates against `["en", "pl", "szl"]` (defaults to `"en"`).
- Attaches `req.lang` and `req.includeTranslations = req.query.includeTranslations === "true"`.

### 3.3 Translation Merger in `Backend/src/utils/serializer.js`
Create a shared helper `resolveLocalizedFields(record, lang, fields, nestedJsonFields)`:
- When `lang === "en"`: returns base fields directly.
- When `lang === "pl"`: for each field, picks `translations?.pl?.[field] ?? base[field]`.
- When `lang === "szl"`: for each field, picks `translations?.szl?.[field] ?? translations?.pl?.[field] ?? base[field]`.
- For nested JSON objects (`WebsitePage.sections`), performs a **deep merge** (`en` → `pl` → `szl`) so translating only `sections.hero.headline` in `szl` does not erase `sections.hero.kicker` or image URLs.
- For arrays (`keyFeatures`, `highlights`, `stats`, `advantages`), uses the localized array only if it is non-empty.
- When `includeTranslations` is `true` (used by the Dashboard CMS), preserves the full `translations` object on the response alongside base fields.

### 3.4 Controllers & Validators
Update `parse*Data` and Zod schemas in:
- `Backend/src/controllers/page.controller.js`
- `Backend/src/controllers/service.controller.js`
- `Backend/src/controllers/project.controller.js`
- `Backend/src/controllers/blog.controller.js`
- `Backend/src/controllers/team.controller.js`
- `Backend/src/controllers/settings.controller.js`
- Corresponding files in `Backend/src/validators/`

Each `GET` handler passes `req.lang` and `{ includeTranslations: req.includeTranslations }` to its `normalize*` serializer function.

---

## 4. Frontend Architecture (`Frontend/`)

### 4.1 `i18next` Setup (`Frontend/src/i18n/`)
Install dependencies:
```bash
npm install i18next react-i18next
```

Create:
- `Frontend/src/i18n/index.js`
- `Frontend/src/i18n/locales/en.json`
- `Frontend/src/i18n/locales/pl.json`
- `Frontend/src/i18n/locales/szl.json`

Configuration highlights:
- `supportedLngs: ["en", "pl", "szl"]`
- `fallbackLng: { szl: ["pl", "en"], pl: ["en"], default: ["en"] }`
- Register `szl` to share Polish (`pl`) pluralization rules (`one`, `few`, `many`, `other`).

### 4.2 URL Routing Strategy (`Frontend/src/App.jsx`)
Use **prefix-based localized routes** with **shared slugs** across all languages:
- English (default): `/`, `/about`, `/services/:slug`, `/projects`, `/team`, `/blog`, `/contact`
- Polish: `/pl`, `/pl/about`, `/pl/services/:slug`, `/pl/projects`, `/pl/team`, `/pl/blog`, `/pl/contact`
- Upper Silesian: `/szl`, `/szl/about`, `/szl/services/:slug`, `/szl/projects`, `/szl/team`, `/szl/blog`, `/szl/contact`

**Why shared slugs?**
Keeping slugs identical (e.g., `/services/real-estate-development`, `/pl/services/real-estate-development`, `/szl/services/real-estate-development`) ensures:
- Switching languages on any page keeps the user on the exact same page.
- `ServicesPage.jsx` slug matching works identically in all 3 languages.
- No duplicate slug collision checks in the database.

Create a `useLocalizedNavigate()` helper hook so internal links automatically preserve the active `/pl` or `/szl` prefix.

### 4.3 Language Switcher (`Frontend/src/components/Header.jsx`)
- Add a clean language selector (`EN | PL | SZL` pill or dropdown) in both the desktop navbar and mobile drawer.
- On change:
  1. Call `i18n.changeLanguage(newLang)`
  2. Persist in `localStorage` (`griffin_lang`)
  3. Update `document.documentElement.lang = newLang`
  4. Navigate to the equivalent localized URL path.

### 4.4 API Client & Per-Language Caching (`Frontend/src/api/client.js`)
- Add an Axios request interceptor that attaches `params.lang = currentLang` (and `X-Lang` header) to all `GET` requests.
- **Important**: Key cached settings by language (`griffin_site_settings_${lang}`) instead of a single global key so switching from `en` to `pl` or `szl` never serves stale English cached settings.
- Include `i18n.language` in component `useEffect` dependency arrays so switching languages immediately re-fetches localized CMS content (`HomePage`, `Header`, `Footer`, `Services`, `About`, `Projects`, `Team`, `Blog`, `Contact`).

### 4.5 SEO & Metadata (`Frontend/src/hooks/usePageSeo.js`)
- Dynamically update `<html lang="en|pl|szl">`.
- Inject `hreflang` alternate links in `<head>` for `en`, `pl`, `szl`, and `x-default`.

---

## 5. Dashboard CMS Workflow (`Dashboard/`)

### 5.1 Shared `<LanguageTabs />` Component
Create `Dashboard/src/components/dashboard/LanguageTabs.jsx`:
```
Editing Language:  [ English (Default) ]  [ Polski (PL) ]  [ Ślōnsko godka (SZL) ]
```
- Displays a completion badge/dot for `PL` and `SZL` indicating whether translations exist.
- Shows a helper banner when editing `PL` or `SZL`: *"Media, slugs, display order, and toggles are shared across all languages. Only text fields below are localized."*

### 5.2 Editor Integration
Wire `<LanguageTabs />` into:
- `Dashboard/src/routes/_authed/dashboard/pages.$slug.jsx` (Home, About, Contact, Privacy Policy, Terms)
- `Dashboard/src/components/dashboard/editors/ServiceEditor.jsx`
- `Dashboard/src/components/dashboard/editors/ProjectEditor.jsx`
- `Dashboard/src/components/dashboard/editors/BlogEditor.jsx`
- `Dashboard/src/components/dashboard/editors/TeamMemberDialog.jsx`
- `Dashboard/src/routes/_authed/dashboard/settings.jsx`

### 5.3 Field Binding Pattern
- When `activeLang === "en"`: read/write `form[field]`.
- When `activeLang === "pl" | "szl"`: read/write `form.translations?.[activeLang]?.[field] ?? ""`, and display the English source text as a muted placeholder or reference hint below the input.
- Ensure all `base44.entities.*.get()` / `list()` calls in the Dashboard pass `?includeTranslations=true` so `form.translations` is always loaded and preserved on save.

---

## 6. Complications & Resolutions

| # | Complication | Cause | Resolution |
| :-: | :--- | :--- | :--- |
| 1 | **Upper Silesian Special Characters & Fonts** | *Ślōnsko godka* (*Ślabikŏrz* orthography) uses glyphs like **`ō, ŏ, ã, ô, ů`** plus Polish **`ć, ę, ł, ń, ó, ś, ź, ż`**. Fonts without full Latin Extended support fall back to mismatched system fonts on individual letters. | Ensure `Playfair Display` and `Inter` in `Frontend/index.html` and `Dashboard/index.html` load with `latin-ext` (or self-host full WOFF2 variable fonts) and visually test all Silesian diacritics (`ō, ŏ, ã`). |
| 2 | **Machine Translation Quality for `szl`** | DeepL does not support `szl`; generic translators often mix Polish/German calques inconsistently for construction terms (*"turnkey"*, *"BIM"*, *"earthworks"*). | Build a shared **Construction Glossary** (`en` / `pl` / `szl`), translate `en` → `pl` first, and have a native Upper Silesian speaker review/adapt `szl.json` and key CMS pages. |
| 3 | **3-Way Pluralization Rules** | English has 2 forms (`1 project`, `2 projects`), whereas Polish & Silesian have 3–4 forms (`1 projekt`, `2–4 projekty`, `5+ projektōw`). | Configure `i18next` to apply Polish pluralization rules to both `pl` and `szl` (`_one`, `_few`, `_many`, `_other` keys in `pl.json` and `szl.json`). |
| 4 | **Settings Cache Poisoning** | `Frontend/src/api/client.js` currently caches `siteSettings` under a single `localStorage` key, which would show stale English header/footer text after switching to `pl` or `szl`. | Partition cache keys by language (`griffin_site_settings_${lang}`) and trigger re-fetch on language change. |
| 5 | **`ServicesPage.jsx` Static `SERVICES_CONFIG`** | Service detail sections (*Overview badges*, *What We Offer*, *Process steps*, *FAQs*, *Why Choose Griffin*) are currently hardcoded in `SERVICES_CONFIG` in `Frontend/src/components/ServicesPage.jsx`. | Move all `SERVICES_CONFIG` text into `i18n` locale files (`servicesDetail.<key>.*`) or into localized CMS `Service` fields so detail pages translate completely. |
| 6 | **Empty String vs. Untranslated Fallback** | Saving an empty `""` string in `translations.szl` could accidentally override `pl`/`en` with a blank screen. | In `serializer.js`, treat `null`, `undefined`, and `""` (empty string) as untranslated so fallback to `pl` / `en` triggers automatically. |
| 7 | **Contact Form & Admin Clarity** | Visitors on `/szl/contact` need translated labels and validation messages, while admins need to know which language to reply in. | Translate all form UI + client validation errors with `t(...)`, and store `language` on `ContactInquiry` so Dashboard admins see the visitor's preferred language. |

---

## 7. Phased Execution Checklist

- [ ] **Phase 1 — Backend & Database**: Add `translations` column in `schema.prisma`, push schema, add `locale.middleware.js`, update `serializer.js` with `szl -> pl -> en` fallback, update controllers & Zod validators.
- [ ] **Phase 2 — Frontend `i18next` Core**: Install `i18next` & `react-i18next`, create `en.json` / `pl.json` / `szl.json`, configure `pl`/`szl` plural rules, update `latin-ext` fonts, and update `client.js` to send `lang` & cache per language.
- [ ] **Phase 3 — Routing & Header Switcher**: Add `/:lang?` localized routing in `App.jsx`, `useLocalizedNavigate`, `hreflang` SEO tags, and the `EN | PL | SZL` switcher in `Header.jsx`.
- [ ] **Phase 4 — Frontend Component Localization**: Replace all static UI text and `SERVICES_CONFIG` with `t(...)` across all pages, modals, and forms.
- [ ] **Phase 5 — Dashboard CMS Language Tabs**: Build `<LanguageTabs />`, pass `?includeTranslations=true` in Dashboard API calls, and integrate into Page, Service, Project, Blog, Team, and Settings editors.
- [ ] **Phase 6 — Content & QA**: Populate `pl` and `szl` translations, run native Silesian proofreading, verify diacritic rendering (`ō, ŏ, ã`), and test fallback behavior across all routes.
