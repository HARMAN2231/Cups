import { StoryAnchorRedirect } from "../components/story-sections";

/** Legacy route — contact lives on Welcome + Home. */
export function ContactPage() {
  return <StoryAnchorRedirect hash="#contact" />;
}
