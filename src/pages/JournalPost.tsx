/**
 * JournalPost — one story as a film: full-bleed parallax opener, the
 * reading column (paragraphs verbatim from data), then the next-story
 * strip and the side-branch exit bar.
 */
import { useParams, Navigate } from "react-router-dom";
import { useJournalPosts, useJournalPostsQuery } from "@/lib/content";
import { PostHero } from "@/components/journal/PostHero";
import { NextStory } from "@/components/journal/NextStory";
import { BackToStory } from "@/components/shared/BackToStory";
import { usePageMeta } from "@/hooks/usePageMeta";

const categoryLabels: Record<string, string> = {
  "case-study": "Case Study",
  "behind-the-scenes": "Behind The Scenes",
  insights: "Insights",
  technology: "Technology",
  tutorials: "Tutorials & Guides",
  announcements: "Announcements",
  culture: "Culture & Team",
};

const JournalPost = () => {
  const { slug } = useParams<{ slug: string }>();
  // One shared query: the seed-defaulted array, plus the fetch state that
  // gates the redirect so a CMS-only slug never bounces mid-fetch.
  const query = useJournalPostsQuery();
  const journalPosts = useJournalPosts();
  const post = journalPosts.find((p) => p.slug === (slug ?? ""));

  // Before the redirect so the hook order stays fixed across renders.
  usePageMeta(
    post ? `${post.title} — Journal | O Studio Innovations` : "Journal | O Studio Innovations",
    post?.excerpt ??
      "Stories, process and perspective from O Studio Innovations."
  );

  // Unknown slug → the journal; still fetching → wait for the real answer.
  if (!post) {
    return query.isPending ? null : <Navigate to="/journal" replace />;
  }

  // The strip links onward, wrapping from the last post back to the first.
  const index = journalPosts.findIndex((p) => p.id === post.id);
  const next = journalPosts[(index + 1) % journalPosts.length];

  return (
    <div>
      <PostHero post={post} categoryLabel={categoryLabels[post.category]} />

      <article className="py-16">
        <div className="container max-w-3xl">
          <div className="space-y-6">
            {post.content.map((paragraph, i) => (
              <p key={i} className="text-foreground/60 leading-relaxed text-base">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </article>

      {next && <NextStory post={next} />}
      <BackToStory />
    </div>
  );
};

export default JournalPost;
