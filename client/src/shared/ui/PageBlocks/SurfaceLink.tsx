import type { ReactNode } from "react";
import type { PublicLink } from "@/shared/api/publicProfile";
import { safeHref } from "@/shared/config/linkHref";

type SurfaceLinkProps = {
  link: PublicLink;
  /** Position on the page, for the fade-in delay. */
  index: number;
  /** The site's icon (favicon or brand mark), drawn at 20px. */
  icon?: ReactNode;
  align?: "center" | "left";
};

/**
 * A link button on the template's one block surface (the same one rows, text and cards use): at least 56px tall,
 * 16px side padding, a 20px icon on the left and a 16px semibold label.
 */
export function SurfaceLink({ link, index, icon, align = "center" }: SurfaceLinkProps) {
  const href = safeHref(link.url);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`pb-surface pp-press fade-up grid min-h-14 grid-cols-[20px_minmax(0,1fr)_20px] items-center gap-3 px-4 py-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--pp-accent)/30 ${
        link.highlight ? "pp-highlight" : ""
      }`}
      style={{ animationDelay: `${120 + index * 50}ms` }}
    >
      <span aria-hidden className="flex h-5 w-5 items-center justify-center [&_img]:!h-5 [&_img]:!w-5 [&_svg]:h-5 [&_svg]:w-5">
        {icon}
      </span>
      <span className={`truncate text-base font-semibold leading-6 ${align === "center" ? "text-center" : "text-left"}`}>{link.title}</span>
      <span aria-hidden />
    </a>
  );
}

/** A run of link buttons, spaced like every other item on the page. */
export function SurfaceLinks({
  links,
  start,
  linkIcon,
  align,
}: {
  links: PublicLink[];
  start: number;
  linkIcon?: (url: string) => ReactNode;
  align?: "center" | "left";
}) {
  return (
    <div className="flex flex-col gap-(--pb-gap)">
      {links.map((link, i) => (
        <SurfaceLink key={link.id} link={link} index={start + i} icon={linkIcon?.(link.url)} align={align} />
      ))}
    </div>
  );
}
