/**
 * content — the site's read path to the CMS (public.projects): published
 * rows as anon, with the seed data in src/data/portfolio.ts as the
 * fallback when Supabase is off, errors, or the table is still empty
 * (AGENTS.md CMS phase: the table wins, data/ is fallback only).
 */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import {
  contactAddress,
  contactEmail,
  contactPhone,
  contactWhatsAppUrl,
  socialLinks,
} from "@/data/contact";
import { faqItems } from "@/data/faq";
import { homeCopy } from "@/data/home";
import { journalPosts } from "@/data/journal";
import { media } from "@/data/media";
import { portfolioFilters, portfolioProjects } from "@/data/portfolio";
import { serviceCategories } from "@/data/services";
import type {
  CategorySlug,
  FAQItem,
  JournalPost,
  PortfolioProject,
  ServiceCategory,
} from "@/types";

/** The CMS row's snake_case columns (DDL: supabase/cms_content_migration.sql). */
type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  client: string;
  year: number;
  categories: string[];
  service_category: string;
  description: string;
  cover_image: string;
  gallery: string[];
  deliverables: string[];
  results: string | null;
  behind_the_scenes: string | null;
  testimonial_quote: string | null;
  testimonial_author: string | null;
  testimonial_role: string | null;
  media_poster: string | null;
  media_video: string | null;
  media_alt: string | null;
};

/**
 * Seed entries keyed by slug — the per-row image fallback chain: an admin
 * row with no image gets its seed twin's picture, and a brand-new row gets
 * the page's standalone stock image, so a content <img> is never empty.
 */
const seedProjectBySlug = new Map(portfolioProjects.map((project) => [project.slug, project]));
const seedPostBySlug = new Map(journalPosts.map((post) => [post.slug, post]));

/** The one place snake_case meets the site's PortfolioProject shape. */
const mapProject = (row: ProjectRow): PortfolioProject => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  client: row.client,
  year: row.year,
  categories: row.categories ?? [],
  serviceCategory: row.service_category as CategorySlug,
  description: row.description,
  coverImage:
    row.cover_image ||
    seedProjectBySlug.get(row.slug)?.coverImage ||
    media.pages.portfolio.poster,
  gallery: row.gallery?.length
    ? row.gallery
    : (seedProjectBySlug.get(row.slug)?.gallery ?? []),
  deliverables: row.deliverables ?? [],
  results: row.results ?? undefined,
  behindTheScenes: row.behind_the_scenes ?? undefined,
  testimonial: row.testimonial_quote
    ? {
        quote: row.testimonial_quote,
        author: row.testimonial_author ?? "",
        role: row.testimonial_role ?? undefined,
      }
    : undefined,
  media: row.media_poster
    ? {
        poster: row.media_poster,
        video: row.media_video ?? undefined,
        alt: row.media_alt ?? "",
      }
    : undefined,
});

export const contentKeys = {
  projects: ["content", "projects"] as const,
  services: ["content", "services"] as const,
  journals: ["content", "journals"] as const,
  faqs: ["content", "faqs"] as const,
  filters: ["content", "filters"] as const,
  settings: ["content", "settings"] as const,
};

/**
 * The raw query: data is undefined until the first result lands. Pages
 * that can redirect on a missing slug (ProjectDetail) gate that redirect
 * on `isPending` so a CMS-only slug never bounces to the list mid-fetch.
 * The queryFn never rejects — every failure path returns the seed list.
 */
export function useProjectsQuery() {
  return useQuery({
    queryKey: contentKeys.projects,
    queryFn: async (): Promise<PortfolioProject[]> => {
      if (!supabase) return portfolioProjects;
      try {
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false });
        if (error) throw error;
        const rows = (data ?? []) as ProjectRow[];
        // Empty table = nothing published yet → the seed still shows.
        if (rows.length === 0) return portfolioProjects;
        console.info(`[cms] projects: ${rows.length} live from Supabase`);
        return rows.map(mapProject);
      } catch (err) {
        console.error("[cms] projects failed — showing seed data", err);
        return portfolioProjects;
      }
    },
  });
}

/** The site's project list — seed data until Supabase has published rows. */
export function useProjects(): PortfolioProject[] {
  return useProjectsQuery().data ?? portfolioProjects;
}

// ============================================================
// SERVICE CATEGORIES (stage 17b) — same read path as projects:
// published rows as anon, seed (src/data/services.ts) as the
// fallback whenever Supabase is off, errors, or still empty.
// ============================================================

/** The CMS row's snake_case columns (DDL: supabase/cms_content_migration.sql). */
type ServiceRow = {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  tagline: string;
  description: string;
  who_its_for: string;
  included: string[];
  deliverables: string[];
  process: { title: string; description: string }[];
  sub_services: string[];
  starting_price: string | null;
  related_project_categories: string[];
  icon: string;
  media_poster: string | null;
  media_video: string | null;
  media_alt: string | null;
};

/** The one place snake_case meets the site's ServiceCategory shape. */
const mapService = (row: ServiceRow): ServiceCategory => ({
  id: row.id,
  slug: row.slug as CategorySlug,
  name: row.name,
  shortName: row.short_name,
  tagline: row.tagline,
  description: row.description,
  whoItsFor: row.who_its_for,
  included: row.included ?? [],
  deliverables: row.deliverables ?? [],
  process: row.process ?? [],
  subServices: row.sub_services ?? [],
  startingPrice: row.starting_price ?? undefined,
  relatedProjectCategories: row.related_project_categories ?? [],
  icon: row.icon,
  media: row.media_poster
    ? {
        poster: row.media_poster,
        video: row.media_video ?? undefined,
        alt: row.media_alt ?? "",
      }
    : undefined,
});

/**
 * The raw query: data is undefined until the first result lands. Pages
 * that can redirect on a missing slug (ServiceDetail) gate that redirect
 * on `isPending` so a CMS-only slug never bounces to the list mid-fetch.
 * The queryFn never rejects — every failure path returns the seed list.
 */
export function useServicesQuery() {
  return useQuery({
    queryKey: contentKeys.services,
    queryFn: async (): Promise<ServiceCategory[]> => {
      if (!supabase) return serviceCategories;
      try {
        const { data, error } = await supabase
          .from("service_categories")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false });
        if (error) throw error;
        const rows = (data ?? []) as ServiceRow[];
        // Empty table = nothing published yet → the seed still shows.
        if (rows.length === 0) return serviceCategories;
        console.info(`[cms] services: ${rows.length} live from Supabase`);
        return rows.map(mapService);
      } catch (err) {
        console.error("[cms] services failed — showing seed data", err);
        return serviceCategories;
      }
    },
  });
}

/** The site's service list — seed data until Supabase has published rows. */
export function useServices(): ServiceCategory[] {
  return useServicesQuery().data ?? serviceCategories;
}

// ============================================================
// JOURNAL POSTS (stage 18b) — same read path again: published
// rows as anon, seed (src/data/journal.ts) as the fallback
// whenever Supabase is off, errors, or still empty.
// ============================================================

/** The CMS row's snake_case columns (DDL: supabase/cms_content_migration.sql). */
type JournalRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  post_date: string;
  read_time: string;
  cover_image: string;
  content: string[];
};

/** The one place snake_case meets the site's JournalPost shape. */
const mapJournal = (row: JournalRow): JournalPost => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  excerpt: row.excerpt,
  category: row.category as JournalPost["category"],
  date: row.post_date,
  readTime: row.read_time,
  coverImage:
    row.cover_image ||
    seedPostBySlug.get(row.slug)?.coverImage ||
    media.pages.journal.poster,
  content: row.content ?? [],
});

/**
 * The raw query: data is undefined until the first result lands. Pages
 * that can redirect on a missing slug (JournalPost) gate that redirect
 * on `isPending` so a CMS-only slug never bounces to the index mid-fetch.
 * The queryFn never rejects — every failure path returns the seed list.
 */
export function useJournalPostsQuery() {
  return useQuery({
    queryKey: contentKeys.journals,
    queryFn: async (): Promise<JournalPost[]> => {
      if (!supabase) return journalPosts;
      try {
        const { data, error } = await supabase
          .from("journal_posts")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true })
          .order("post_date", { ascending: false });
        if (error) throw error;
        const rows = (data ?? []) as JournalRow[];
        // Empty table = nothing published yet → the seed still shows.
        if (rows.length === 0) return journalPosts;
        console.info(`[cms] journal: ${rows.length} live from Supabase`);
        return rows.map(mapJournal);
      } catch (err) {
        console.error("[cms] journal failed — showing seed data", err);
        return journalPosts;
      }
    },
  });
}

/** The site's journal list — seed data until Supabase has published rows. */
export function useJournalPosts(): JournalPost[] {
  return useJournalPostsQuery().data ?? journalPosts;
}

// ============================================================
// FAQ ITEMS (stage 19b) — same read path: published rows as
// anon, seed (src/data/faq.ts) as the fallback whenever
// Supabase is off, errors, or still empty. Ordered by
// sort_order (the DDL's contract for the FAQ page).
// ============================================================

/** The CMS row's snake_case columns (DDL: supabase/cms_content_migration.sql). */
type FaqRow = {
  id: string;
  question: string;
  answer: string;
  category: string;
};

/** The one place snake_case meets the site's FAQItem shape. */
const mapFaq = (row: FaqRow): FAQItem => ({
  id: row.id,
  question: row.question,
  answer: row.answer,
  category: row.category as FAQItem["category"],
});

/**
 * The raw query: data is undefined until the first result lands.
 * The queryFn never rejects — every failure path returns the seed list.
 */
export function useFaqQuery() {
  return useQuery({
    queryKey: contentKeys.faqs,
    queryFn: async (): Promise<FAQItem[]> => {
      if (!supabase) return faqItems;
      try {
        const { data, error } = await supabase
          .from("faq_items")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true });
        if (error) throw error;
        const rows = (data ?? []) as FaqRow[];
        // Empty table = nothing published yet → the seed still shows.
        if (rows.length === 0) return faqItems;
        console.info(`[cms] faq: ${rows.length} live from Supabase`);
        return rows.map(mapFaq);
      } catch (err) {
        console.error("[cms] faq failed — showing seed data", err);
        return faqItems;
      }
    },
  });
}

/** The site's FAQ list — seed data until Supabase has published rows. */
export function useFaqItems(): FAQItem[] {
  return useFaqQuery().data ?? faqItems;
}

// ============================================================
// PORTFOLIO FILTERS (stage 20b) — the category chips above the
// portfolio grid. Structural UI: no published flag (the DDL's
// contract — anon always reads), ordered by sort_order. Seed
// (src/data/portfolio.ts) is the fallback whenever Supabase is
// off, errors, or the table is still empty. "All" is not a row:
// FilterChips pins that chip itself.
// ============================================================

/** The CMS row's snake_case columns (DDL: supabase/cms_content_migration.sql). */
type FilterRow = {
  id: string;
  value: string;
  label: string;
};

/** One chip — the shape the seed's list already uses ({ label, value }). */
type FilterOption = {
  label: string;
  value: string;
};

/** The one place snake_case meets the site's chip shape. */
const mapFilter = (row: FilterRow): FilterOption => ({
  label: row.label,
  value: row.value,
});

/**
 * The raw query: data is undefined until the first result lands.
 * The queryFn never rejects — every failure path returns the seed list.
 */
export function usePortfolioFiltersQuery() {
  return useQuery({
    queryKey: contentKeys.filters,
    queryFn: async (): Promise<FilterOption[]> => {
      if (!supabase) return portfolioFilters;
      try {
        const { data, error } = await supabase
          .from("portfolio_filters")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true });
        if (error) throw error;
        const rows = (data ?? []) as FilterRow[];
        // Empty table = nothing seeded yet → the seed chips still show.
        if (rows.length === 0) return portfolioFilters;
        console.info(`[cms] filters: ${rows.length} live from Supabase`);
        return rows.map(mapFilter);
      } catch (err) {
        console.error("[cms] filters failed — showing seed data", err);
        return portfolioFilters;
      }
    },
  });
}

/** The site's chips — seed data until Supabase has rows. */
export function usePortfolioFilters(): FilterOption[] {
  return usePortfolioFiltersQuery().data ?? portfolioFilters;
}

// ============================================================
// SITE SETTINGS (stage 21) — the system values shown everywhere:
// contact details (footer, Careers page, WhatsApp buttons) and
// social links. Key/value table, no published flag (anon always
// reads). The seed (src/data/contact.ts) is merged in per key,
// so a missing row can never blank the footer.
// ============================================================

/** The CMS row's columns (DDL: supabase/site_settings_migration.sql). */
type SettingRow = {
  key: string;
  value: string;
};

/** Every value the site's contact points read (snake_case = DB keys). */
export interface SiteSettings {
  contact_phone: string;
  contact_email: string;
  contact_address: string;
  contact_whatsapp_url: string;
  social_youtube: string;
  social_tiktok: string;
  social_instagram: string;
  social_facebook: string;
  social_whatsapp: string;
  // Home page copy (stage 22) — promise beats: one line per beat.
  home_hero_title: string;
  home_hero_sub: string;
  home_promise_lines: string;
  home_promise_sub: string;
  home_cta_title: string;
  home_cta_sub: string;
  home_work_heading: string;
  home_story_heading: string;
  home_journal_label: string;
  // Announcement bar (stages 23-24) — "true"/"false" on/off; the effect
  // picks the animation: typewriter | marquee | fade | static.
  announcement_enabled: string;
  announcement_text: string;
  announcement_link: string;
  announcement_effect: string;
}

/** Per-key fallback, mirrored from src/data/contact.ts + home.ts (untouched). */
const settingsSeed: SiteSettings = {
  contact_phone: contactPhone,
  contact_email: contactEmail,
  contact_address: contactAddress,
  contact_whatsapp_url: contactWhatsAppUrl,
  social_youtube: socialLinks.youtube,
  social_tiktok: socialLinks.tiktok,
  social_instagram: socialLinks.instagram,
  social_facebook: socialLinks.facebook,
  social_whatsapp: socialLinks.whatsapp,
  home_hero_title: homeCopy.heroTitle,
  home_hero_sub: homeCopy.heroSub,
  home_promise_lines: homeCopy.promiseLines.join("\n"),
  home_promise_sub: homeCopy.promiseSub,
  home_cta_title: homeCopy.ctaTitle,
  home_cta_sub: homeCopy.ctaSub,
  home_work_heading: homeCopy.workHeading,
  home_story_heading: homeCopy.storyHeading,
  home_journal_label: homeCopy.journalLabel,
  announcement_enabled: "false",
  announcement_text: "",
  announcement_link: "",
  announcement_effect: "typewriter",
};

/**
 * The raw query: data is undefined until the first result lands.
 * The queryFn never rejects — every failure path returns the seed.
 */
export function useSiteSettingsQuery() {
  return useQuery({
    queryKey: contentKeys.settings,
    // Settings change from the admin while this tab is open — always
    // refetch on focus/mount and poll quietly, so a toggle-off on the
    // admin lands here even without a focus event.
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchInterval: 30_000,
    queryFn: async (): Promise<SiteSettings> => {
      if (!supabase) return settingsSeed;
      try {
        const { data, error } = await supabase
          .from("site_settings")
          .select("key, value")
          .order("key", { ascending: true });
        if (error) throw error;
        const rows = (data ?? []) as SettingRow[];
        if (rows.length === 0) return settingsSeed;
        // Merge per key: a CMS row wins, an absent key keeps the seed.
        const merged: SiteSettings = { ...settingsSeed };
        for (const row of rows) {
          if (row.key in merged) {
            merged[row.key as keyof SiteSettings] = row.value;
          }
        }
        console.info(`[cms] settings: ${rows.length} live from Supabase`);
        return merged;
      } catch (err) {
        console.error("[cms] settings failed — showing seed data", err);
        return settingsSeed;
      }
    },
  });
}

/** The site's settings — seed values until Supabase has rows. */
export function useSiteSettings(): SiteSettings {
  return useSiteSettingsQuery().data ?? settingsSeed;
}
