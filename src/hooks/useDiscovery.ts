/**
 * useDiscovery — the shared project-discovery logic: which objective the
 * visitor picked, the services it recommends, and each service's example
 * project. The Discover page and the Home StoryPicker both read it so the
 * two surfaces can never disagree.
 */
import { useState } from "react";
import { discoveryOptions } from "@/data/discovery";
import { useProjects, useServices } from "@/lib/content";

export function useDiscovery() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const projects = useProjects();
  const services = useServices();
  const selected = discoveryOptions.find((o) => o.id === selectedId);
  const recommendedServices =
    selected?.recommendedCategories
      .map((slug) => services.find((service) => service.slug === slug))
      .filter(Boolean) ?? [];

  /** The example project shown beside a recommended service. */
  const exampleProject = (slug: string) =>
    projects.find((p) => p.serviceCategory === slug);

  return { selectedId, setSelectedId, selected, recommendedServices, exampleProject };
}
