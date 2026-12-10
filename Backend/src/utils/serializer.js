/**
 * Normalization & Localization utilities ensuring API responses provide both
 * camelCase and snake_case fields, and resolve `en` / `pl` / `szl` translations
 * with `szl -> pl -> en` fallback.
 */

function isNonEmptyValue(val) {
  if (val === undefined || val === null) return false;
  if (typeof val === "string") return val.trim() !== "";
  if (Array.isArray(val)) return val.length > 0;
  return true;
}

function isPlainObject(val) {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

function parseLocaleOptions(options) {
  if (typeof options === "string") {
    return { lang: options, includeTranslations: false };
  }
  return {
    lang: options?.lang || "en",
    includeTranslations: Boolean(options?.includeTranslations),
  };
}

function getFallbackOrder(lang) {
  const normalized = String(lang || "en").toLowerCase();
  if (normalized === "szl") return ["szl", "pl"];
  if (normalized === "pl") return ["pl"];
  return [];
}

function pickLocalized(translations, lang, keys, baseValue) {
  const order = getFallbackOrder(lang);
  if (!order.length || !isPlainObject(translations)) return baseValue;

  const keyList = Array.isArray(keys) ? keys : [keys];
  for (const l of order) {
    const bucket = translations[l];
    if (!isPlainObject(bucket)) continue;
    for (const k of keyList) {
      if (isNonEmptyValue(bucket[k])) {
        return bucket[k];
      }
    }
  }
  return baseValue;
}

function deepMergeObjects(baseObj, overrideObj) {
  if (!isPlainObject(overrideObj)) return baseObj;
  const result = { ...baseObj };
  for (const [key, val] of Object.entries(overrideObj)) {
    if (isPlainObject(val) && isPlainObject(result[key])) {
      result[key] = deepMergeObjects(result[key], val);
    } else if (isNonEmptyValue(val)) {
      result[key] = val;
    }
  }
  return result;
}

function resolveSections(baseSections, translations, lang) {
  const order = getFallbackOrder(lang);
  if (!order.length || !isPlainObject(translations)) return baseSections;

  if (Array.isArray(baseSections)) {
    return pickLocalized(translations, lang, "sections", baseSections);
  }

  let merged = isPlainObject(baseSections) ? { ...baseSections } : {};
  // Apply in reverse fallback order: pl first, then szl overrides pl
  for (const l of [...order].reverse()) {
    const localizedSections = translations?.[l]?.sections;
    if (isPlainObject(localizedSections)) {
      merged = deepMergeObjects(merged, localizedSections);
    }
  }
  return merged;
}

function attachTranslationsMeta(output, rawTranslations, includeTranslations, lang) {
  if (includeTranslations) {
    output.translations = isPlainObject(rawTranslations) ? rawTranslations : {};
  } else {
    delete output.translations;
  }
  output.lang = lang;
  return output;
}

const PROJECT_STATUS_DISPLAY = {
  PLANNING: "Planning",
  ONGOING: "Ongoing",
  COMPLETED: "Completed",
  ON_HOLD: "Planning",
};

export function normalizeProject(p, options = {}) {
  if (!p) return null;
  const { lang, includeTranslations } = parseLocaleOptions(options);
  const tr = p.translations;
  const statusDisplay = PROJECT_STATUS_DISPLAY[p.status] || p.status || "Ongoing";
  const coverImg = p.coverImage ?? p.cover_image ?? "";

  const name = pickLocalized(tr, lang, "name", p.name);
  const category = pickLocalized(tr, lang, "category", p.category);
  const location = pickLocalized(tr, lang, "location", p.location);
  const shortDesc = pickLocalized(tr, lang, ["shortDescription", "short_description"], p.shortDescription ?? p.short_description ?? "");
  const fullDesc = pickLocalized(tr, lang, ["fullDescription", "full_description"], p.fullDescription ?? p.full_description ?? "");

  return attachTranslationsMeta(
    {
      ...p,
      name,
      category,
      location,
      status: statusDisplay,
      coverImage: coverImg,
      cover_image: coverImg,
      client_name: p.clientName ?? p.client_name ?? null,
      clientName: p.clientName ?? p.client_name ?? null,
      start_date: p.startDate ?? p.start_date ?? null,
      completion_date: p.completionDate ?? p.completion_date ?? null,
      short_description: shortDesc,
      shortDescription: shortDesc,
      full_description: fullDesc,
      fullDescription: fullDesc,
      display_order: p.displayOrder ?? p.display_order ?? 0,
      displayOrder: p.displayOrder ?? p.display_order ?? 0,
      created_date: p.createdAt ?? p.created_date ?? new Date().toISOString(),
      updated_date: p.updatedAt ?? p.updated_date ?? new Date().toISOString(),
    },
    tr,
    includeTranslations,
    lang
  );
}

export function normalizeService(s, options = {}) {
  if (!s) return null;
  const { lang, includeTranslations } = parseLocaleOptions(options);
  const tr = s.translations;
  const cardImg = s.cardImage ?? s.card_image ?? null;
  const heroImg = s.heroImage ?? s.hero_image ?? null;
  const overviewImg = s.overviewImage ?? s.overview_image ?? null;

  const title = pickLocalized(tr, lang, "title", s.title);
  const category = pickLocalized(tr, lang, "category", s.category);
  const shortDesc = pickLocalized(tr, lang, ["shortDescription", "short_description"], s.shortDescription ?? s.short_description ?? "");
  const fullDesc = pickLocalized(tr, lang, ["fullDescription", "full_description"], s.fullDescription ?? s.full_description ?? "");
  const keyFeatures = pickLocalized(tr, lang, ["keyFeatures", "key_features"], s.keyFeatures ?? s.key_features ?? []);

  return attachTranslationsMeta(
    {
      ...s,
      title,
      category,
      cardImage: cardImg,
      card_image: cardImg,
      heroImage: heroImg,
      hero_image: heroImg,
      overviewImage: overviewImg,
      overview_image: overviewImg,
      short_description: shortDesc,
      shortDescription: shortDesc,
      full_description: fullDesc,
      fullDescription: fullDesc,
      key_features: keyFeatures,
      keyFeatures: keyFeatures,
      display_order: s.displayOrder ?? s.display_order ?? 0,
      displayOrder: s.displayOrder ?? s.display_order ?? 0,
      created_date: s.createdAt ?? s.created_date ?? new Date().toISOString(),
      updated_date: s.updatedAt ?? s.updated_date ?? new Date().toISOString(),
    },
    tr,
    includeTranslations,
    lang
  );
}

export function normalizeBlogPost(b, options = {}) {
  if (!b) return null;
  const { lang, includeTranslations } = parseLocaleOptions(options);
  const tr = b.translations;

  const title = pickLocalized(tr, lang, "title", b.title);
  const excerpt = pickLocalized(tr, lang, "excerpt", b.excerpt);
  const content = pickLocalized(tr, lang, "content", b.content);
  const category = pickLocalized(tr, lang, "category", b.category);
  const tags = pickLocalized(tr, lang, "tags", b.tags ?? []);

  return attachTranslationsMeta(
    {
      ...b,
      title,
      excerpt,
      content,
      category,
      tags,
      featured_image: b.featuredImage ?? b.featured_image ?? null,
      reading_time: b.readingTime ?? b.reading_time ?? 5,
      publication_date: b.publicationDate ?? b.publication_date ?? null,
      created_date: b.createdAt ?? b.created_date ?? new Date().toISOString(),
      updated_date: b.updatedAt ?? b.updated_date ?? new Date().toISOString(),
    },
    tr,
    includeTranslations,
    lang
  );
}

const INQUIRY_STATUS_DISPLAY = {
  NEW: "New",
  CONTACTED: "Contacted",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Converted",
  ARCHIVED: "Closed",
};

export function normalizeInquiry(i) {
  if (!i) return null;
  const statusDisplay = INQUIRY_STATUS_DISPLAY[i.status] || i.status || "New";

  let internalNotes = [];
  if (i.notes) {
    try {
      const parsed = JSON.parse(i.notes);
      if (Array.isArray(parsed)) {
        internalNotes = parsed;
      } else if (typeof parsed === "string") {
        internalNotes = [{ note: parsed, author: "Staff", date: i.updatedAt || new Date().toISOString() }];
      }
    } catch {
      internalNotes = [{ note: i.notes, author: "Staff", date: i.updatedAt || new Date().toISOString() }];
    }
  }

  return {
    ...i,
    status: statusDisplay,
    full_name: i.fullName ?? i.full_name ?? "",
    project_type: i.projectType ?? i.project_type ?? null,
    assigned_to: i.assignedTo ?? i.assigned_to ?? null,
    internal_notes: internalNotes,
    internalNotes: internalNotes,
    notes: i.notes,
    language: i.language ?? "en",
    created_date: i.createdAt ?? i.created_date ?? new Date().toISOString(),
    updated_date: i.updatedAt ?? i.updated_date ?? new Date().toISOString(),
  };
}

export function normalizeTeamMember(t, options = {}) {
  if (!t) return null;
  const { lang, includeTranslations } = parseLocaleOptions(options);
  const tr = t.translations;

  const designation = pickLocalized(tr, lang, "designation", t.designation);
  const shortBio = pickLocalized(tr, lang, ["shortBio", "short_bio"], t.shortBio ?? t.short_bio ?? "");
  const detailedBio = pickLocalized(tr, lang, ["detailedBio", "detailed_bio"], t.detailedBio ?? t.detailed_bio ?? "");
  const experience = pickLocalized(tr, lang, "experience", t.experience);
  const skills = pickLocalized(tr, lang, "skills", t.skills ?? []);

  return attachTranslationsMeta(
    {
      ...t,
      designation,
      experience,
      skills,
      full_name: t.fullName ?? t.full_name ?? "",
      fullName: t.fullName ?? t.full_name ?? "",
      short_bio: shortBio,
      shortBio: shortBio,
      detailed_bio: detailedBio,
      detailedBio: detailedBio,
      linkedin_url: t.linkedinUrl ?? t.linkedin_url ?? null,
      linkedin: t.linkedinUrl ?? t.linkedin_url ?? null,
      instagram_url: t.instagramUrl ?? t.instagram_url ?? null,
      instagram: t.instagramUrl ?? t.instagram_url ?? null,
      display_order: t.displayOrder ?? t.display_order ?? 0,
      created_date: t.createdAt ?? t.created_date ?? new Date().toISOString(),
      updated_date: t.updatedAt ?? t.updated_date ?? new Date().toISOString(),
    },
    tr,
    includeTranslations,
    lang
  );
}

export function normalizeSiteSettings(s, options = {}) {
  if (!s) return null;
  const { lang, includeTranslations } = parseLocaleOptions(options);
  const tr = s.translations;

  const companyName = pickLocalized(tr, lang, ["companyName", "company_name"], s.companyName ?? s.company_name ?? "Griffin Construction");
  const tagline = pickLocalized(tr, lang, "tagline", s.tagline ?? "");
  const companyDescription = pickLocalized(tr, lang, ["companyDescription", "company_description"], s.companyDescription ?? s.company_description ?? "");
  const address = pickLocalized(tr, lang, "address", s.address ?? "");
  const workingHours = pickLocalized(tr, lang, ["workingHours", "working_hours"], s.workingHours ?? s.working_hours ?? "");
  const headerCtaText = pickLocalized(tr, lang, ["headerCtaText", "header_cta_text"], s.headerCtaText ?? s.header_cta_text ?? "");
  const footerDescription = pickLocalized(tr, lang, ["footerDescription", "footer_description"], s.footerDescription ?? s.footer_description ?? "");
  const copyrightText = pickLocalized(tr, lang, ["copyrightText", "copyright_text"], s.copyrightText ?? s.copyright_text ?? "");

  return attachTranslationsMeta(
    {
      ...s,
      companyName,
      company_name: companyName,
      tagline,
      company_description: companyDescription,
      companyDescription,
      logo: s.logo ?? "",
      footer_logo: s.footerLogo ?? s.footer_logo ?? "",
      footerLogo: s.footerLogo ?? s.footer_logo ?? "",
      favicon: s.favicon ?? "",
      phone_display: s.phoneDisplay ?? s.phone_display ?? s.phone,
      address,
      maps_link: s.mapsLink ?? s.maps_link ?? "",
      mapsLink: s.mapsLink ?? s.maps_link ?? "",
      map_embed_url: s.mapEmbedUrl ?? s.map_embed_url ?? "",
      mapEmbedUrl: s.mapEmbedUrl ?? s.map_embed_url ?? "",
      working_hours: workingHours,
      workingHours,
      website_url: s.websiteUrl ?? s.website_url ?? "",
      header_cta_text: headerCtaText,
      headerCtaText,
      header_cta_link: s.headerCtaLink ?? s.header_cta_link ?? "",
      youtube: s.youtube ?? "",
      nav_items: s.navItems ?? s.nav_items ?? [],
      navItems: s.navItems ?? s.nav_items ?? [],
      footer_description: footerDescription,
      footerDescription,
      footer_quick_links: s.footerQuickLinks ?? s.footer_quick_links ?? [],
      footerQuickLinks: s.footerQuickLinks ?? s.footer_quick_links ?? [],
      footer_service_links: s.footerServiceLinks ?? s.footer_service_links ?? [],
      footerServiceLinks: s.footerServiceLinks ?? s.footer_service_links ?? [],
      copyright_text: copyrightText,
      copyrightText,
      privacy_link: s.privacyLink ?? s.privacy_link ?? "/privacy-policy",
      privacyLink: s.privacyLink ?? s.privacy_link ?? "/privacy-policy",
      terms_link: s.termsLink ?? s.terms_link ?? "/terms-and-conditions",
      termsLink: s.termsLink ?? s.terms_link ?? "/terms-and-conditions",
      show_projects: s.showProjects !== undefined ? Boolean(s.showProjects) : (s.show_projects !== undefined ? Boolean(s.show_projects) : true),
      showProjects: s.showProjects !== undefined ? Boolean(s.showProjects) : (s.show_projects !== undefined ? Boolean(s.show_projects) : true),
      updated_date: s.updatedAt ?? s.updated_date ?? new Date().toISOString(),
    },
    tr,
    includeTranslations,
    lang
  );
}

export function normalizeMediaAsset(m) {
  if (!m) return null;
  return {
    ...m,
    file_url: m.fileUrl ?? m.file_url ?? "",
    file_type: m.fileType ?? m.file_type ?? "Image",
    mime_type: m.mimeType ?? m.mime_type ?? null,
    alt_text: m.altText ?? m.alt_text ?? null,
    created_date: m.createdAt ?? m.created_date ?? new Date().toISOString(),
    updated_date: m.updatedAt ?? m.updated_date ?? new Date().toISOString(),
  };
}

export function normalizeActivityLog(a) {
  if (!a) return null;
  return {
    ...a,
    entity_type: a.entityType ?? a.entity_type ?? "",
    entity_title: a.entityTitle ?? a.entity_title ?? "",
    user_email: a.userEmail ?? a.user_email ?? null,
    user_name: a.userName ?? a.user_name ?? null,
    created_date: a.createdAt ?? a.created_date ?? new Date().toISOString(),
  };
}

export function normalizeWebsitePage(p, options = {}) {
  if (!p) return null;
  const { lang, includeTranslations } = parseLocaleOptions(options);
  const tr = p.translations;

  const title = pickLocalized(tr, lang, "title", p.title);
  const heading = pickLocalized(tr, lang, "heading", p.heading);
  const subtitle = pickLocalized(tr, lang, "subtitle", p.subtitle);
  const description = pickLocalized(tr, lang, "description", p.description ?? null);
  const ctaText = pickLocalized(tr, lang, ["ctaText", "cta_text"], p.ctaText ?? p.cta_text ?? null);
  const seoTitle = pickLocalized(tr, lang, ["seoTitle", "seo_title"], p.seoTitle ?? p.seo_title ?? null);
  const seoDescription = pickLocalized(tr, lang, ["seoDescription", "seo_description"], p.seoDescription ?? p.seo_description ?? null);
  const lastRevised = pickLocalized(tr, lang, ["lastRevised", "last_revised"], p.lastRevised ?? p.last_revised ?? null);
  const sections = resolveSections(p.sections, tr, lang);
  const stats = pickLocalized(tr, lang, "stats", p.stats);
  const advantages = pickLocalized(tr, lang, "advantages", p.advantages);

  return attachTranslationsMeta(
    {
      ...p,
      title,
      heading,
      subtitle,
      description,
      sections,
      stats,
      advantages,
      page_type: p.pageType ?? p.page_type ?? "general",
      hero_image: p.heroImage ?? p.hero_image ?? null,
      heroImage: p.heroImage ?? p.hero_image ?? null,
      hero_secondary_image: p.heroSecondaryImage ?? p.hero_secondary_image ?? null,
      heroSecondaryImage: p.heroSecondaryImage ?? p.hero_secondary_image ?? null,
      cta_text: ctaText,
      ctaText,
      cta_link: p.ctaLink ?? p.cta_link ?? null,
      seo_title: seoTitle,
      seoTitle,
      seo_description: seoDescription,
      seoDescription,
      canonical_url: p.canonicalUrl ?? p.canonical_url ?? null,
      canonicalUrl: p.canonicalUrl ?? p.canonical_url ?? null,
      og_image: p.ogImage ?? p.og_image ?? null,
      ogImage: p.ogImage ?? p.og_image ?? null,
      robots_index: p.robotsIndex !== undefined ? Boolean(p.robotsIndex) : (p.robots_index !== undefined ? Boolean(p.robots_index) : true),
      robotsIndex: p.robotsIndex !== undefined ? Boolean(p.robotsIndex) : (p.robots_index !== undefined ? Boolean(p.robots_index) : true),
      last_revised: lastRevised,
      lastRevised,
      published: p.published !== undefined ? Boolean(p.published) : true,
      created_date: p.createdAt ?? p.created_date ?? new Date().toISOString(),
      updated_date: p.updatedAt ?? p.updated_date ?? new Date().toISOString(),
    },
    tr,
    includeTranslations,
    lang
  );
}

export function normalizeNewsletterSubscriber(s) {
  if (!s) return null;
  return {
    ...s,
    created_date: s.createdAt ?? s.created_date ?? new Date().toISOString(),
    updated_date: s.updatedAt ?? s.updated_date ?? new Date().toISOString(),
  };
}

export function normalizeUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    full_name: u.fullName,
    role: u.role ? u.role.toLowerCase() : "user",
    phone: u.phone ?? null,
    avatar: u.avatar ?? null,
    created_date: u.createdAt ?? new Date().toISOString(),
    updated_date: u.updatedAt ?? new Date().toISOString(),
  };
}
