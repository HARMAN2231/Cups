import { StoryAnchorRedirect } from "../components/story-sections";

/** Legacy route — story lives on Welcome + Home. */
export function AboutPage() {
  return <StoryAnchorRedirect hash="#how-it-works" />;
}
