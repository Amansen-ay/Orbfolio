import { useCallback, useState } from "react";
import type { PublicBlock } from "@/shared/api/blocks";

type TextBlockData = Extract<PublicBlock, { type: "text" }>;
type HeaderBlockData = Extract<PublicBlock, { type: "header" }>;

type TextBlockProps = {
  block: TextBlockData;
  /** Put the text on the template's card (photo and gradient templates only). */
  onSurface: boolean;
  /** The template's alignment. Centered templates still left-align anything longer than two lines. */
  align: "center" | "left";
  /** Grid tiles: fill the tile and clip long text. */
  fill?: boolean;
};

/** Text longer than this opens collapsed, with "Read more". */
const COLLAPSED_LINES = 3;

/** A short note: 15px, line-height 1.6, the template's main text color. */
export function TextBlock({ block, onSurface, align, fill = false }: TextBlockProps) {
  const { heading, body } = block.data;
  const [expanded, setExpanded] = useState(false);
  // Lines the body takes at full length: a guess first, then measured (and re-measured on resize).
  const [lines, setLines] = useState(() => (body.includes("\n") || body.length > 80 ? 3 : 1));
  const measure = useCallback((element: HTMLParagraphElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const lineHeight = parseFloat(getComputedStyle(element).lineHeight) || 24;
      setLines(Math.round(element.scrollHeight / lineHeight));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Measured at full length (scrollHeight counts the clipped lines too), so the toggle only shows when needed.
  const long = lines > COLLAPSED_LINES;
  const centered = align === "center" && lines <= 2;
  const alignClass = centered ? "text-center" : "text-left";
  const color = onSurface ? "var(--pb-text)" : "var(--pb-page-text)";
  const clamp = fill ? "line-clamp-6" : long && !expanded ? "line-clamp-3" : "";

  const content = (
    <>
      {heading && (
        <h2 className="text-[17px] font-bold leading-snug [font-family:var(--pb-heading-font)]" style={{ color: onSurface ? "var(--pb-heading)" : "var(--pb-page-heading)" }}>
          {heading}
        </h2>
      )}
      <p ref={measure} className={`whitespace-pre-line break-words text-[15px] leading-[1.6] ${heading ? "mt-1" : ""} ${clamp}`} style={{ color }}>
        {body}
      </p>
      {long && !fill && (
        <button
          type="button"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
          className="pb-link mt-1 text-sm font-semibold focus-visible:outline-none"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </>
  );

  if (onSurface) return <section className={`pb-surface px-4 py-3 ${alignClass} ${fill ? "h-full overflow-hidden" : ""}`}>{content}</section>;
  return (
    <section className={`px-1 ${alignClass}`} style={{ textShadow: "var(--pb-page-shadow)" }}>
      {content}
    </section>
  );
}

/** A small, letter-spaced section label the owner places between links and blocks. */
export function SectionHeader({ block, align }: { block: HeaderBlockData; align: "center" | "left" }) {
  return (
    <h2
      className={`px-1 text-xs font-semibold uppercase leading-4 tracking-[0.12em] text-(--pb-label) ${align === "center" ? "text-center" : "text-left"}`}
      style={{ textShadow: "var(--pb-page-shadow)" }}
    >
      {block.data.text}
    </h2>
  );
}
