/**
 * CustomerRelations — /careers/customer-relations: the Customer
 * Relations & Marketing Officer posting (verbatim advert copy)
 * followed by the short CV form. Mirrors the careers base page's
 * structure — hero, content, apply, back to story.
 */
import { CareersHero } from "@/components/careers/CareersHero";
import { JobPosting } from "@/components/careers/JobPosting";
import { ShortCvForm } from "@/components/careers/ShortCvForm";
import { BackToStory } from "@/components/shared/BackToStory";
import { usePageMeta } from "@/hooks/usePageMeta";
import { customerRelationsPosting } from "@/data/jobPostings";

const CustomerRelations = () => {
  usePageMeta(
    "Customer Relations & Marketing Officer — Careers | O Studio Innovations",
    "Creative Arts, Entertainment & Events — join O Studio Innovations as a Customer Relations & Marketing Officer."
  );

  return (
    <div>
      <CareersHero
        descriptor={customerRelationsPosting.title}
        tagline="Customer engagement. Marketing. Entertainment."
      />

      <JobPosting posting={customerRelationsPosting} />

      <ShortCvForm posting={customerRelationsPosting} />

      <BackToStory />
    </div>
  );
};

export default CustomerRelations;
