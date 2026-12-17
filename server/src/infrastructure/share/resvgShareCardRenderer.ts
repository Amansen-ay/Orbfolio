import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import type { ShareCard, ShareCardRenderer } from '../../application/share/ports/shareCardRenderer.js';
import { isStoredImage } from '../../domain/blocks/parseBlock.js';

const WIDTH = 1200;
const HEIGHT = 630;
const FONT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../assets/fonts');
const FONT_FILES = ["inter-400.ttf", "inter-600.ttf", "inter-800.ttf"].map((file) => path.join(FONT_DIR, file));

function escapeXml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]!);
}

/** Cuts text to roughly `max` characters on a word boundary. */
function clip(value: string, max: number): string {
    if (value.length <= max) return value;
    const cut = value.slice(0, max - 1);
    return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 12)).trimEnd()}…`;
}

/** Splits text into at most `lines` lines of about `width` characters. */
function wrap(value: string, width: number, lines: number): string[] {
    const words = value.split(/\s+/);
    const out: string[] = [];
    let current = "";
    for (const word of words) {
        if ((current + " " + word).trim().length > width && current) {
            out.push(current);
            current = word;
            if (out.length === lines) break;
        } else {
            current = `${current} ${word}`.trim();
        }
    }
    if (out.length < lines && current) out.push(current);
    if (out.length === lines && words.join(" ").length > out.join(" ").length) out[lines - 1] = `${clip(out[lines - 1]!, width - 1).replace(/[\s,.;:|…-]+$/, "")}…`;
    return out.slice(0, lines);
}

function initialsOf(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1]![0] : "")).toUpperCase() || "O";
}

/** The profile photo as a square PNG data URI. Only Orbfolio's own uploads are fetched. */
async function avatarDataUri(url: string | undefined): Promise<string | null> {
    if (!url || !isStoredImage(url)) return null;
    const square = url.replace("/image/upload/", "/image/upload/w_360,h_360,c_fill,g_face,f_png/");
    try {
        const response = await fetch(square, { signal: AbortSignal.timeout(4000) });
        if (!response.ok) return null;
        const bytes = Buffer.from(await response.arrayBuffer());
        return bytes.length > 0 && bytes.length < 2_000_000 ? `data:image/png;base64,${bytes.toString("base64")}` : null;
    } catch {
        return null;
    }
}

/** Builds the card as SVG (photo, name, @username, headline, brand) and rasterises it with resvg. */
export class ResvgShareCardRenderer implements ShareCardRenderer {
    async render(card: ShareCard): Promise<Buffer> {
        const { theme } = card;
        const photo = await avatarDataUri(card.avatarUrl);
        const name = escapeXml(clip(card.name, 24));
        const nameSize = card.name.length > 18 ? 60 : 72;
        const headline = card.headline ? wrap(card.headline, 42, 2).map(escapeXml) : [];
        const avatarX = 110;
        const avatarY = 175;
        const avatarSize = 240;
        const textX = 420;

        const background = theme.backgroundEnd
            ? `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.background}"/><stop offset="1" stop-color="${theme.backgroundEnd}"/></linearGradient>`
            : "";
        const glow = theme.glow
            ? `<radialGradient id="glow" cx="0.85" cy="0.1" r="0.7"><stop offset="0" stop-color="${theme.glow}" stop-opacity="0.45"/><stop offset="1" stop-color="${theme.glow}" stop-opacity="0"/></radialGradient>`
            : "";

        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    ${background}${glow}
    <clipPath id="avatar"><circle cx="${avatarX + avatarSize / 2}" cy="${avatarY + avatarSize / 2}" r="${avatarSize / 2}"/></clipPath>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${theme.backgroundEnd ? "url(#bg)" : theme.background}"/>
  ${theme.glow ? `<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)"/>` : ""}
  <circle cx="${WIDTH - 40}" cy="${HEIGHT + 60}" r="260" fill="${theme.accent}" fill-opacity="0.08"/>
  <circle cx="${avatarX + avatarSize / 2}" cy="${avatarY + avatarSize / 2}" r="${avatarSize / 2 + 10}" fill="${theme.accent}" fill-opacity="0.9"/>
  <circle cx="${avatarX + avatarSize / 2}" cy="${avatarY + avatarSize / 2}" r="${avatarSize / 2 + 4}" fill="${theme.backgroundEnd ? theme.background : theme.background}"/>
  ${
      photo
          ? `<image href="${photo}" x="${avatarX}" y="${avatarY}" width="${avatarSize}" height="${avatarSize}" clip-path="url(#avatar)" preserveAspectRatio="xMidYMid slice"/>`
          : `<circle cx="${avatarX + avatarSize / 2}" cy="${avatarY + avatarSize / 2}" r="${avatarSize / 2}" fill="${theme.accent}"/>
  <text x="${avatarX + avatarSize / 2}" y="${avatarY + avatarSize / 2 + 30}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="88" fill="#ffffff">${escapeXml(initialsOf(card.name))}</text>`
  }
  <text x="${textX}" y="${headline.length ? 270 : 300}" font-family="Inter" font-weight="800" font-size="${nameSize}" letter-spacing="-1.5" fill="${theme.heading}">${name}</text>
  <text x="${textX}" y="${headline.length ? 322 : 352}" font-family="Inter" font-weight="600" font-size="32" fill="${theme.accent}">@${escapeXml(card.username)}</text>
  ${headline.map((line, i) => `<text x="${textX}" y="${388 + i * 44}" font-family="Inter" font-weight="400" font-size="30" fill="${theme.text}">${line}</text>`).join("\n  ")}
  <text x="${avatarX}" y="${HEIGHT - 60}" font-family="Inter" font-weight="800" font-size="30" fill="${theme.heading}">Orb<tspan fill="${theme.accent}">folio</tspan></text>
</svg>`;

        const resvg = new Resvg(svg, {
            fitTo: { mode: "width", value: WIDTH },
            font: { fontFiles: FONT_FILES, loadSystemFonts: true, defaultFontFamily: "Inter" },
        });
        return Buffer.from(resvg.render().asPng());
    }
}
