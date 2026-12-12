import { useEffect, useRef, useState, type ReactNode } from "react";

type ScaleToFitProps = {
  /** Natural (unscaled) size of the content. */
  width: number;
  height: number;
  children: ReactNode;
  /** Never scale above this (default 1 = only shrink). */
  maxScale?: number;
  className?: string;
};

/**
 * Renders fixed-size content (like a phone mockup) and scales it down to fit the
 * space its parent gives it, keeping the aspect ratio. The parent must have a height.
 */
export function ScaleToFit({ width, height, children, maxScale = 1, className = "" }: ScaleToFitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width: availableWidth, height: availableHeight } = entry.contentRect;
      setScale(Math.min(maxScale, availableWidth / width, availableHeight / height));
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [width, height, maxScale]);

  return (
    <div ref={containerRef} className={`relative h-full w-full ${className}`}>
      {/* Absolutely centered + scaled: the scaled box always fits, so there's no need to clip
          (clipping would cut off shadows and glows into a visible rectangle). */}
      <div
        className="absolute left-1/2 top-1/2"
        style={{ width, height, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}
