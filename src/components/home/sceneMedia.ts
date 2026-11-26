/**
 * sceneMedia — the media helpers the Home scene visuals share: the
 * service's poster asset and the gallery stills pulled from the live
 * project list each visual passes in (the CMS list, seed as fallback).
 * Kept out of serviceScenes.config.ts so visuals never import data here.
 */
import { getServiceMedia, media } from "@/data/media";
import type { MediaAsset, PortfolioProject, ServiceCategory } from "@/types";

/** The scene's asset: the service's registry entry, reel still as safety net. */
export const assetFor = (service: ServiceCategory): MediaAsset =>
  getServiceMedia(service) ?? media.reel;

/** Just the poster URL for a scene (registry is complete for all six slugs). */
export const posterFor = (service: ServiceCategory): string =>
  assetFor(service).poster;

/** Gallery stills from the passed-in projects whose categories match this service. */
export const relatedGalleryImages = (
  service: ServiceCategory,
  projects: PortfolioProject[]
): string[] =>
  projects
    .filter((project) =>
      project.categories.some((category) =>
        service.relatedProjectCategories.includes(category)
      )
    )
    .flatMap((project) => project.gallery);
