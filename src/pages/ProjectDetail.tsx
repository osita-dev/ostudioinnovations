/**
 * ProjectDetail — composes the film: title sequence (the expand
 * destination), story with lightbox gallery, optional BTS and pull quote,
 * end credits with the booking button, then the next-project strip.
 * Unknown slugs still redirect to the portfolio.
 */
import { useParams, Navigate } from "react-router-dom";
import { TitleSequence } from "@/components/project/TitleSequence";
import { ProjectStory } from "@/components/project/ProjectStory";
import { BehindTheScenes } from "@/components/project/BehindTheScenes";
import { PullQuote } from "@/components/project/PullQuote";
import { EndCredits } from "@/components/project/EndCredits";
import { NextProject } from "@/components/project/NextProject";
import { useProjects, useProjectsQuery, useServices } from "@/lib/content";
import { usePageMeta } from "@/hooks/usePageMeta";

const ProjectDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  // One shared query: the seed-defaulted array, plus the fetch state that
  // gates the redirect so a CMS-only slug never bounces mid-fetch.
  const query = useProjectsQuery();
  const projects = useProjects();
  const services = useServices();
  const project = projects.find((p) => p.slug === (slug ?? ""));

  // Before the redirect so the hook order stays fixed across renders.
  usePageMeta(
    project
      ? `${project.title} — Portfolio | O Studio Innovations`
      : "Portfolio | O Studio Innovations",
    project?.description ??
      "Real projects from O Studio Innovations — film, content, events and technology work."
  );

  // Unknown slug → the list; still fetching → wait for the real answer.
  if (!project) {
    return query.isPending ? null : <Navigate to="/portfolio" replace />;
  }

  const service = services.find((s) => s.slug === project.serviceCategory);
  const index = projects.findIndex((p) => p.id === project.id);
  const next = projects[(index + 1) % projects.length];

  return (
    <div>
      <TitleSequence project={project} service={service} />
      <ProjectStory project={project} />
      <BehindTheScenes text={project.behindTheScenes} />
      <PullQuote testimonial={project.testimonial} />
      <EndCredits project={project} service={service} />
      <NextProject next={next} />
    </div>
  );
};

export default ProjectDetail;
