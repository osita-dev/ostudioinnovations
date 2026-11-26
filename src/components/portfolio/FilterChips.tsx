/**
 * FilterChips — the category pills from the CMS (portfolio_filters), with the
 * structural "All" chip pinned first ("all" is not a row in the table). The
 * active value lives in the URL (?category=) through the page's search params
 * so any filtered view can be deep-linked; choosing "all" clears the param.
 */
import { usePortfolioFilters } from "@/lib/content";
import { cn } from "@/lib/utils";

type FilterChipsProps = {
  /** Current ?category= value ("all" when the param is absent). */
  active: string;
  onSelect: (value: string) => void;
};

export function FilterChips({ active, onSelect }: FilterChipsProps) {
  const filters = usePortfolioFilters();
  // Seed data carries "all" too — drop it so the pinned chip never doubles.
  const chips = filters.filter((filter) => filter.value !== "all");

  const chipClass = (value: string) =>
    cn(
      "rounded-full border px-4 py-2 text-xs tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      active === value
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
    );

  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Filter projects by category"
    >
      <button
        type="button"
        aria-pressed={active === "all"}
        onClick={() => onSelect("all")}
        className={chipClass("all")}
      >
        All
      </button>
      {chips.map((filter) => (
        <button
          key={filter.value}
          type="button"
          aria-pressed={active === filter.value}
          onClick={() => onSelect(filter.value)}
          className={chipClass(filter.value)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
