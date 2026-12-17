import type { JSX } from "react";
import { Globe } from "lucide-react";
import { SiteFavicon } from "@/shared/ui/SiteFavicon";
import {
  FaGithub,
  FaYoutube,
  FaInstagram,
  FaTwitter,
  FaLinkedinIn,
  FaTiktok,
  FaFacebookF,
} from "react-icons/fa";
import { MdEmail } from "react-icons/md";

const ICONS_BY_HOSTNAME: { match: string; icon: JSX.Element }[] = [
  { match: "github.com", icon: <FaGithub size={15} /> },
  { match: "youtube.com", icon: <FaYoutube size={15} /> },
  { match: "youtu.be", icon: <FaYoutube size={15} /> },
  { match: "instagram.com", icon: <FaInstagram size={15} /> },
  { match: "twitter.com", icon: <FaTwitter size={15} /> },
  { match: "x.com", icon: <FaTwitter size={15} /> },
  { match: "linkedin.com", icon: <FaLinkedinIn size={15} /> },
  { match: "tiktok.com", icon: <FaTiktok size={15} /> },
  { match: "facebook.com", icon: <FaFacebookF size={15} /> },
];

export function getPreviewIcon(url: string): JSX.Element {
  if (url.startsWith("mailto:")) {
    return <MdEmail size={16} />;
  }

  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    const match = ICONS_BY_HOSTNAME.find((entry) => hostname === entry.match || hostname.endsWith(`.${entry.match}`));
    // Well-known sites keep their brand mark (it takes the template's text color); others show their favicon.
    return match?.icon ?? <SiteFavicon key={hostname} url={url} size={16} />;
  } catch {
    return <Globe size={15} />;
  }
}
