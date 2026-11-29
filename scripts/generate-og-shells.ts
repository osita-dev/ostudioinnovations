/**
 * generate-og-shells — after `vite build`, writes one dist/<route>/index.html
 * per shareable route, each a copy of the built index.html with that page's
 * og:/twitter:/title/description/canonical tags injected. Social crawlers read
 * raw HTML only (never JS) and Vercel serves filesystem files before the SPA
 * rewrite, so these static shells are what WhatsApp/X/LinkedIn/Telegram see
 * when a link is shared. Fail-open: Supabase unreachable → seed data still
 * generates shells; a missing og: head block fails the build loudly.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { journalPosts } from "../src/data/journal";
import { media } from "../src/data/media";
import { portfolioProjects } from "../src/data/portfolio";
import { serviceCategories } from "../src/data/services";
import type { CategorySlug } from "../src/types";

const SITE = "https://www.ostudioinnovations.com";
const OG_DEFAULT = `${SITE}/og-default.png`;
// Public values (they ship in the browser bundle by design); env wins when set.
const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL ?? "https://dohhbxsfhfmtizluygxh.supabase.co";
const SUPABASE_ANON =
  process.env.VITE_SUPABASE_ANON_KEY ??
  "sb_publishable_lqS6BemHGt_v1ZgktUxa3A_GsSNfTRw";

type Shell = { path: string; title: string; description: string; image: string };

type ProjectRow = { slug: string; title: string; description: string; cover_image: string | null };
type JournalRow = { slug: string; title: string; excerpt: string; cover_image: string | null };
type ServiceRow = {
  slug: string;
  name: string;
  tagline: string | null;
  description: string;
  media_poster: string | null;
};

/** Collapse whitespace (so multi-line copy never breaks an attribute). */
const clean = (value: string): string => value.replace(/\s+/g, " ").trim();

/** Shorten to card length on a word boundary. */
const truncate = (value: string, max = 200): string => {
  const text = clean(value);
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const word = cut.lastIndexOf(" ");
  return `${cut.slice(0, word > 40 ? word : 40)}…`;
};

/** HTML-attribute escape (titles like "Media & Events" must not break tags). */
const esc = (value: string): string =>
  clean(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Absolute og:image URL — relative CMS paths get the site origin. */
const abs = (value: string | null | undefined, fallback: string): string => {
  const raw = clean(value ?? "");
  if (!raw) return fallback;
  if (/^https?:\/\//.test(raw)) return raw;
  if (raw.startsWith("/")) return `${SITE}${raw}`;
  return `${SITE}/${raw}`;
};

/** A service's poster: its own media, else the registry entry, else the brand card. */
const servicePoster = (slug: string): string =>
  media.services[slug as CategorySlug]?.poster ?? OG_DEFAULT;

/** PostgREST GET for one table's published rows; null on any failure (seed wins). */
const fetchRows = async <T>(query: string): Promise<T[] | null> => {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${query}`, {
      headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T[];
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    console.warn(`[og-shells] ${query.split("?")[0]} fetch failed (${reason}) — seed data instead`);
    return null;
  }
};

/** Section + static routes: copy mirrors each page's own usePageMeta strings. */
const staticShells: Shell[] = [
  { path: "/services", title: "What we do - Services | O Studio Innovations", description: "Six services, one studio: Media & Events, Film & Production, Content & Entertainment, Technology, Creative Services, and Studio Rental.", image: media.pages.services.poster },
  { path: "/portfolio", title: "Now showing - Portfolio | O Studio Innovations", description: "Real projects, by category - the O Studio Innovations portfolio of film, content, events and technology work.", image: media.pages.portfolio.poster },
  { path: "/journal", title: "Journal - Stories, process, and perspective | O Studio Innovations", description: "Project breakdowns, behind-the-scenes notes, and insights from across O Studio.", image: media.pages.journal.poster },
  { path: "/about", title: "About - We create. We build. We document. | O Studio Innovations", description: "O Studio Innovations sits at the intersection of creative production and technology.", image: media.pages.about.poster },
  { path: "/careers", title: "Join the crew - Careers | O Studio Innovations", description: "Creativity. Storytelling. Collaboration. Apply to join O Studio Innovations as a Content Creator / Editor.", image: media.pages.careers.poster },
  { path: "/careers/customer-relations", title: "Customer Relations & Marketing Officer - Careers | O Studio Innovations", description: "Creative Arts, Entertainment & Events - join O Studio Innovations as a Customer Relations & Marketing Officer.", image: media.pages.careers.poster },
  { path: "/faq", title: "FAQ - Answers before you have to ask | O Studio Innovations", description: "The common questions about working with O Studio.", image: OG_DEFAULT },
  { path: "/discover", title: "Project Discovery | O Studio Innovations", description: "You don't need to know the exact service name - just tell us the outcome you want, and we'll point you to the right team.", image: media.pages.discover.poster },
  { path: "/start-project", title: "Start a Project | O Studio Innovations", description: "Tell us about your project - a few quick steps, and the O Studio team replies with a plan.", image: media.pages.startProject.poster },
  { path: "/studio-rental", title: "Book a studio session - Studio Rental | O Studio Innovations", description: "Studio Rental is the space. A booking is your request to hold a slot - tell us the space, the date, and how you'll use it.", image: media.pages.studioRental.poster },
];

/** Content routes: CMS published rows win, seed lists are the fallback (content.ts rule). */
const buildContentShells = async (): Promise<Shell[]> => {
  const [projectRows, journalRows, serviceRows] = await Promise.all([
    fetchRows<ProjectRow>("projects?select=slug,title,description,cover_image&published=eq.true"),
    fetchRows<JournalRow>("journal_posts?select=slug,title,excerpt,cover_image&published=eq.true"),
    fetchRows<ServiceRow>("service_categories?select=slug,name,tagline,description,media_poster&published=eq.true"),
  ]);

  const seedProject = new Map(portfolioProjects.map((p) => [p.slug, p]));
  const seedPost = new Map(journalPosts.map((p) => [p.slug, p]));
  const seedService = new Map(serviceCategories.map((s) => [s.slug, s]));

  const projects: Shell[] =
    projectRows && projectRows.length > 0
      ? projectRows.map((row) => ({
          path: `/portfolio/${row.slug}`,
          title: `${row.title} - Portfolio | O Studio Innovations`,
          description: truncate(row.description) || "Real projects from the O Studio Innovations portfolio of film, content, events and technology work.",
          image: abs(row.cover_image || seedProject.get(row.slug)?.coverImage, media.pages.portfolio.poster),
        }))
      : portfolioProjects.map((project) => ({
          path: `/portfolio/${project.slug}`,
          title: `${project.title} - Portfolio | O Studio Innovations`,
          description: truncate(project.description),
          image: abs(project.coverImage, media.pages.portfolio.poster),
        }));

  const journals: Shell[] =
    journalRows && journalRows.length > 0
      ? journalRows.map((row) => ({
          path: `/journal/${row.slug}`,
          title: `${row.title} - Journal | O Studio Innovations`,
          description: truncate(row.excerpt) || "Stories, process and perspective from O Studio Innovations.",
          image: abs(row.cover_image || seedPost.get(row.slug)?.coverImage, media.pages.journal.poster),
        }))
      : journalPosts.map((post) => ({
          path: `/journal/${post.slug}`,
          title: `${post.title} - Journal | O Studio Innovations`,
          description: truncate(post.excerpt),
          image: abs(post.coverImage, media.pages.journal.poster),
        }));

  const services: Shell[] =
    serviceRows && serviceRows.length > 0
      ? serviceRows.map((row) => ({
          path: `/services/${row.slug}`,
          title: `${row.name} | O Studio Innovations`,
          description: truncate(row.tagline ?? "") || truncate(row.description) || "Six services, one studio at O Studio Innovations.",
          image: abs(row.media_poster || seedService.get(row.slug as CategorySlug)?.media?.poster, servicePoster(row.slug)),
        }))
      : serviceCategories.map((service) => ({
          path: `/services/${service.slug}`,
          title: `${service.name} | O Studio Innovations`,
          description: truncate(service.tagline) || truncate(service.description) || "Six services, one studio at O Studio Innovations.",
          image: abs(service.media?.poster, servicePoster(service.slug)),
        }));

  return [...projects, ...journals, ...services];
};

/** Swap one meta tag's content attr; warn (don't fail) if the template lost the tag. */
const setContent = (html: string, tag: string, value: string): string => {
  const rx = new RegExp(`<meta (?:property|name)="${tag}" content="[^"]*"\\s*/?>`);
  if (!rx.test(html)) {
    console.warn(`[og-shells] template is missing <meta … "${tag}"> — left as-is`);
    return html;
  }
  return html.replace(rx, (match) => match.replace(/content="[^"]*"/, `content="${esc(value)}"`));
};

/** The per-page injection: same built HTML, this page's identity only. */
const inject = (template: string, shell: Shell): string => {
  const url = `${SITE}${shell.path}`;
  let html = template.replace(/<title>[^<]*<\/title>/, `<title>${esc(shell.title)}</title>`);
  html = setContent(html, "description", shell.description);
  html = setContent(html, "og:title", shell.title);
  html = setContent(html, "og:description", shell.description);
  html = setContent(html, "og:image", shell.image);
  html = setContent(html, "og:image:alt", shell.title);
  html = setContent(html, "og:url", url);
  html = setContent(html, "twitter:title", shell.title);
  html = setContent(html, "twitter:description", shell.description);
  html = setContent(html, "twitter:image", shell.image);
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    (match) => match.replace(/href="[^"]*"/, `href="${url}"`),
  );
  // Only the brand card's dimensions are known; never claim a size the image isn't.
  if (shell.image !== OG_DEFAULT) {
    html = html.replace(/\s*<meta property="og:image:(?:width|height)" content="[^"]*"\s*\/?>/g, "");
  }
  return html;
};

const main = async (): Promise<void> => {
  const templatePath = join(process.cwd(), "dist", "index.html");
  if (!existsSync(templatePath)) {
    console.error("[og-shells] dist/index.html missing — run vite build first");
    process.exit(1);
  }
  const template = readFileSync(templatePath, "utf8");
  if (!template.includes('<meta property="og:title"')) {
    console.error("[og-shells] dist/index.html lost its og: head block — refusing to ship broken cards");
    process.exit(1);
  }

  const shells = [...staticShells, ...(await buildContentShells())];
  for (const shell of shells) {
    const outFile = join(process.cwd(), "dist", shell.path, "index.html");
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, inject(template, shell), "utf8");
  }
  console.log(`[og-shells] wrote ${shells.length} per-page preview shells into dist/`);
};

main().catch((err: unknown) => {
  // Fail-open: a shell bug must never take the site's build down with it.
  console.warn("[og-shells] skipped —", err instanceof Error ? err.message : err);
});
