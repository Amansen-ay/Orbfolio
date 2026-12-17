import type { JSX } from "react";
import {
  FaGithub,
  FaLinkedinIn,
  FaInstagram,
  FaYoutube,
  FaTiktok,
  FaFacebookF,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { Globe } from "lucide-react";
import { SiteFavicon } from "@/shared/ui/SiteFavicon";

const VISUALS_BY_HOSTNAME: { match: string; icon: JSX.Element; background: string }[] = [
  { match: "github.com", icon: <FaGithub />, background: "bg-zinc-100" },
  { match: "youtube.com", icon: <FaYoutube />, background: "bg-red-100" },
  { match: "youtu.be", icon: <FaYoutube />, background: "bg-red-100" },
  { match: "instagram.com", icon: <FaInstagram />, background: "bg-pink-100" },
  { match: "twitter.com", icon: <FaXTwitter />, background: "bg-sky-100" },
  { match: "x.com", icon: <FaXTwitter />, background: "bg-sky-100" },
  { match: "linkedin.com", icon: <FaLinkedinIn />, background: "bg-blue-100" },
  { match: "tiktok.com", icon: <FaTiktok />, background: "bg-zinc-100" },
  { match: "facebook.com", icon: <FaFacebookF />, background: "bg-blue-100" },
];

export function getLinkVisual(url: string): { icon: JSX.Element; background: string } {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    const match = VISUALS_BY_HOSTNAME.find((entry) => hostname === entry.match || hostname.endsWith(`.${entry.match}`));
    return match ?? { icon: <SiteFavicon key={hostname} url={url} size={20} />, background: "bg-white ring-1 ring-zinc-200" };
  } catch {
    return { icon: <Globe />, background: "bg-orange-100" };
  }
}
