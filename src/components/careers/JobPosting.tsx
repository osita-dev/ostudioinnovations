/**
 * JobPosting — renders one job posting's sections (intro, key
 * responsibilities, requirements, what we look for, how to apply,
 * closing line and hashtags) straight from the data file, so the
 * advert copy stays verbatim and the page only composes sections.
 */
import type { JobPosting as Posting } from "@/data/jobPostings";

function SectionHeading({ children }: { children: string }) {
  return (
    <h2 className="font-serif-display text-2xl sm:text-3xl mb-6">{children}</h2>
  );
}

function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="space-y-4">
      {items.map((item, index) => (
        <li key={item} className="flex gap-4">
          <span className="mt-1 w-6 shrink-0 text-xs text-muted-foreground/70 tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-muted-foreground leading-relaxed">{item}</span>
        </li>
      ))}
    </ol>
  );
}

export function JobPosting({ posting }: { posting: Posting }) {
  return (
    <>
      {/* INTRO — industry chip plus the opening paragraphs */}
      <section className="border-b border-border">
        <div className="container max-w-3xl py-16">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <p className="text-xs tracking-widest-plus uppercase text-primary">
              Open position
            </p>
            <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
              {posting.industry}
            </span>
          </div>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            {posting.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* KEY RESPONSIBILITIES */}
      <section className="border-b border-border">
        <div className="container max-w-3xl py-16">
          <SectionHeading>Key Responsibilities</SectionHeading>
          <NumberedList items={posting.responsibilities} />
        </div>
      </section>

      {/* REQUIREMENTS & QUALIFICATIONS */}
      <section className="border-b border-border">
        <div className="container max-w-3xl py-16">
          <SectionHeading>Requirements &amp; Qualifications</SectionHeading>
          <NumberedList items={posting.requirements} />
        </div>
      </section>

      {/* WHAT WE ARE LOOKING FOR */}
      <section className="border-b border-border">
        <div className="container max-w-3xl py-16">
          <SectionHeading>What We Are Looking For</SectionHeading>
          <p className="mb-5 text-muted-foreground leading-relaxed">
            {posting.lookingForLead}
          </p>
          <ul className="space-y-3">
            {posting.lookingFor.map((trait) => (
              <li key={trait} className="flex gap-4">
                <span
                  aria-hidden
                  className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                />
                <span className="text-muted-foreground leading-relaxed">{trait}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* HOW TO APPLY — email, subject and deadline from the advert */}
      <section className="border-b border-border">
        <div className="container max-w-3xl py-16">
          <SectionHeading>How to Apply</SectionHeading>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Interested and qualified candidates should send their CV to:
            </p>
            <p className="mt-3 font-serif-display text-base text-foreground">
              Email:{" "}
              <a
                href={`mailto:${posting.applyEmail}?subject=${encodeURIComponent(posting.applySubject)}`}
                className="underline underline-offset-4 hover:text-foreground/80"
              >
                {posting.applyEmail}
              </a>
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Subject: {posting.applySubject}
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Application Deadline: {posting.deadline}
            </p>
            <p className="mt-3 text-sm text-foreground/80">
              Only shortlisted candidates will be contacted.
            </p>
          </div>
        </div>
      </section>

      {/* CLOSING LINE + HASHTAGS */}
      <section>
        <div className="container max-w-3xl py-16">
          <p className="font-serif-display text-xl sm:text-2xl text-foreground/90 leading-snug">
            {posting.closing}
          </p>
          <p className="mt-5 text-xs text-muted-foreground/70">
            {posting.hashtags.join("  ")}
          </p>
        </div>
      </section>
    </>
  );
}
