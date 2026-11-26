/**
 * OpenPositions — the "Open Positions" block on /careers linking
 * both live roles: the Content Creator base (anchor to the form
 * on the same page) and the Customer Relations & Marketing
 * Officer posting (its own route).
 */
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface PositionCard {
  title: string;
  summary: string;
  to: string;
}

const positions: PositionCard[] = [
  {
    title: "Content Creator / Editor",
    summary:
      "Bring ideas to life through recording, editing, storytelling and creative concept development.",
    to: "#apply",
  },
  {
    title: "Customer Relations & Marketing Officer",
    summary:
      "Grow our audience, strengthen customer relationships and promote our creative and entertainment activities.",
    to: "/careers/customer-relations",
  },
];

export function OpenPositions() {
  return (
    <section className="border-b border-border">
      <div className="container max-w-3xl py-16">
        <p className="text-xs tracking-widest-plus uppercase text-primary mb-5">
          Open Positions
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {positions.map((position) =>
            position.to.startsWith("#") ? (
              <a
                key={position.title}
                href={position.to}
                className="group rounded-2xl border border-border bg-card p-6 shadow-card transition-colors hover:border-primary/40"
              >
                <p className="font-serif-display text-lg">{position.title}</p>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {position.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs text-primary">
                  Apply on this page
                  <ArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </a>
            ) : (
              <Link
                key={position.title}
                to={position.to}
                className="group rounded-2xl border border-border bg-card p-6 shadow-card transition-colors hover:border-primary/40"
              >
                <p className="font-serif-display text-lg">{position.title}</p>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {position.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs text-primary">
                  View posting & apply
                  <ArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            )
          )}
        </div>
      </div>
    </section>
  );
}
