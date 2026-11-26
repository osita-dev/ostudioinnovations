/**
 * Home — the film's full run: cold open (HeroReel), the promise
 * (PromiseWords), the six service scenes, then Stage 7's proof — work
 * index, trust, story picker, the credits card and the journal strip.
 */
import { useMemo } from "react";
import { HeroReel } from "@/components/home/HeroReel";
import { PromiseWords, type PromiseLine } from "@/components/home/PromiseWords";
import { ServiceScenes } from "@/components/home/ServiceScenes";
import { WorkIndex } from "@/components/home/WorkIndex";
import { TrustScene } from "@/components/home/TrustScene";
import { StoryPicker } from "@/components/home/StoryPicker";
import { CreditsCTA } from "@/components/home/CreditsCTA";
import { JournalStrip } from "@/components/home/JournalStrip";
import { media } from "@/data/media";
import { useProjects, useSiteSettings } from "@/lib/content";
import { usePageMeta } from "@/hooks/usePageMeta";

// Promise beats pair with stills by position: the texts come from the
// CMS (settings), the stills stay in the media registry — extra beats
// cycle the available stills, removing beats shortens the scene.
const PROMISE_MEDIA = [
  media.pages.portfolio,
  media.services.technology,
  media.services["film-production"],
];

const Home = () => {
  const projects = useProjects();
  const settings = useSiteSettings();
  const promiseLines = useMemo<PromiseLine[]>(
    () =>
      settings.home_promise_lines
        .split("\n")
        .map((text) => text.trim())
        .filter(Boolean)
        .map((text, i) => ({
          text,
          media: PROMISE_MEDIA[i % PROMISE_MEDIA.length],
        })),
    [settings.home_promise_lines]
  );

  usePageMeta(
    "O Studio Innovations | Creative. Digital. Production.",
    "O Studio Innovations — a creative and technology studio covering Media & Events, Film & Production, Content & Entertainment, Technology & Digital Solutions, Creative Services, and Studio Rental. Where creativity meets innovation."
  );

  return (
    <div>
      <HeroReel />
      <PromiseWords lines={promiseLines} />
      <ServiceScenes />
      <WorkIndex projects={projects} />
      <TrustScene />
      <StoryPicker />
      <CreditsCTA />
      <JournalStrip />
    </div>
  );
};

export default Home;
