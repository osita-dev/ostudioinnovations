/**
 * JournalStrip — a quiet row of the four journal posts (thumbnail plus
 * title) sitting between the credits card and the footer, giving the film
 * one last doorway into deeper reading. Content comes from the CMS (seed
 * as fallback), same read path as the journal pages.
 */
import { Link } from "react-router-dom";
import { Reveal } from "@/cinema/motion/Reveal";
import { stagger } from "@/cinema/motion/presets";
import { useJournalPosts, useSiteSettings } from "@/lib/content";

export function JournalStrip() {
  const journalPosts = useJournalPosts();
  const settings = useSiteSettings();

  return (
    <section className="border-t border-border py-16">
      <div className="container">
        <Reveal>
          <h2 className="text-xs uppercase tracking-widest-plus text-foreground/60">
            {settings.home_journal_label}
          </h2>
        </Reveal>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {journalPosts.map((post, i) => (
            <Reveal as="li" key={post.slug} delay={stagger.base * i}>
              <Link
                to={`/journal/${post.slug}`}
                className="group flex items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <img
                  src={post.coverImage}
                  alt=""
                  loading="lazy"
                  className="h-24 w-24 shrink-0 rounded-lg border border-border object-cover"
                />
                <span className="min-w-0 text-sm leading-snug text-foreground/60 transition-colors group-hover:text-foreground">
                  {post.title}
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
