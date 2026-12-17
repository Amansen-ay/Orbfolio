import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Soft fade at whichever edge has more cards to scroll to, instead of a hard cut. */
function fade({ start, end }: { start: boolean; end: boolean }) {
  if (start && end) return undefined;
  return `linear-gradient(to right, ${start ? "#000" : "transparent"}, #000 ${start ? "0" : "24px"}, #000 calc(100% - ${end ? "0px" : "40px"}), ${end ? "#000" : "transparent"})`;
}

type SectionCarouselProps = {
  /** The section's name, drawn by the template (SectionHeader or its own). */
  label: ReactNode;
  /** Section name for the arrows' labels. */
  name: string;
  cards: { key: string; node: ReactNode }[];
};

/**
 * A side-by-side section: its name, then cards in one row that scrolls sideways and snaps to each card.
 * The row runs to the page's side edges so the next card peeks in, which shows there is more.
 * Mouse users get small arrows beside the name; touch users swipe. Renders two siblings so the page's
 * section spacing (28px above the name, 10px under it) still applies.
 */
export function SectionCarousel({ label, name, cards }: SectionCarouselProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  function step(direction: -1 | 1) {
    const el = scroller.current;
    if (!el) return;
    // About one card at a time; snapping lines it up.
    const card = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: direction * ((card?.offsetWidth ?? 240) + 12), behavior: "smooth" });
  }

  const arrow =
    "flex h-7 w-7 items-center justify-center rounded-full border border-(--pb-border) bg-(--pb-surface) text-(--pb-text) shadow-sm backdrop-blur transition disabled:opacity-35 hover:enabled:scale-105";

  return (
    <>
      <div className="pb-header-item fade-up relative" style={{ animationDelay: "180ms" }}>
        {label}
        {!(edges.start && edges.end) && (
          <div className="absolute inset-y-0 right-0 hidden items-center gap-1.5 [@media(hover:hover)_and_(pointer:fine)]:flex">
            <button type="button" className={arrow} onClick={() => step(-1)} disabled={edges.start} aria-label={`Scroll ${name} back`}>
              <ChevronLeft size={15} aria-hidden />
            </button>
            <button type="button" className={arrow} onClick={() => step(1)} disabled={edges.end} aria-label={`Scroll ${name} forward`}>
              <ChevronRight size={15} aria-hidden />
            </button>
          </div>
        )}
      </div>
      <div
        ref={scroller}
        onScroll={measure}
        role="list"
        aria-label={name}
        className="pb-carousel fade-up -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 pt-0.5"
        style={{ animationDelay: "200ms", maskImage: fade(edges), WebkitMaskImage: fade(edges) }}
      >
        {cards.map((card) => (
          <div key={card.key} role="listitem" className="w-[68%] max-w-[240px] shrink-0 snap-start">
            {card.node}
          </div>
        ))}
      </div>
    </>
  );
}
