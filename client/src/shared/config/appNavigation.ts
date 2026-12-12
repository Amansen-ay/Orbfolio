import { BarChart3, LayoutDashboard, Link2, Palette, Settings, User, type LucideIcon } from "lucide-react";

export type AppNavItem = {
  label: string;
  icon: LucideIcon;
  url: string;
  /** Shown in the top bar while this page is open. */
  subtitle: string;
};

/** The signed-in app's pages, in sidebar order. The sidebar and top bar both read this. */
export const APP_NAVIGATION: AppNavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, url: "/dashboard", subtitle: "Manage your links and profile." },
  { label: "My Links", icon: Link2, url: "/mylinks", subtitle: "Add, edit and organize your links." },
  { label: "Appearance", icon: Palette, url: "/appearance", subtitle: "Choose a template and colors for your page." },
  { label: "Profile", icon: User, url: "/profile", subtitle: "Update your public profile details." },
  { label: "Analytics", icon: BarChart3, url: "/analytics", subtitle: "See how your orbit is performing." },
  { label: "Settings", icon: Settings, url: "/settings", subtitle: "Manage your account." },
];

export function findNavItem(pathname: string) {
  return APP_NAVIGATION.find((item) => pathname === item.url || pathname.startsWith(`${item.url}/`));
}
