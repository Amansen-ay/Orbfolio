import type { ReactNode } from "react";

/** One page item the owner can put in a section: a link or a block other than a section. */
export type SectionChoice = {
  /** The page editor's item key, e.g. "link:abc" or "block:def". */
  key: string;
  name: string;
  /** "Link", "Video", "Audio", "Image" or "Text". */
  kind: string;
  icon: ReactNode;
  /** The section it sits in now, if another one. */
  currentSection?: string;
};
