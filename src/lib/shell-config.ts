import type { ComponentProps } from "react";
import type { Icon } from "@/components/ui/Icons";

type SidebarItem = {
  disabled?: boolean;
  href: string;
  icon: ComponentProps<typeof Icon>["name"];
  label: string;
};

type TopNavItem = "Agent Status" | "Global View" | "Network";

export type ShellConfig = {
  contentWidth: "standard" | "wide";
  headerSearchWidth: "compact" | "default" | "wide";
  newBidHasPlus: boolean;
  searchPlaceholder: string;
  showBrandMark: boolean;
  showFab: boolean;
  showHeaderDot: boolean;
  showHeaderUserMeta: boolean;
  showSidebarProfile: boolean;
  topNavActive?: TopNavItem;
};

export const sidebarItems: SidebarItem[] = [
  { href: "/", icon: "dashboard", label: "Dashboard" },
  { href: "/bids", icon: "bids", label: "Bids" },
  { href: "/documents", icon: "document", label: "Documents" },
  { href: "/pipeline", icon: "pipeline", label: "Pipeline" },
  { disabled: true, href: "/analytics", icon: "analytics", label: "Analytics" },
];

export const topNavItems: TopNavItem[] = [
  "Global View",
  "Agent Status",
  "Network",
];

export function getShellConfig(pathname: string): ShellConfig {
  if (pathname.startsWith("/documents")) {
    return {
      contentWidth: "standard",
      headerSearchWidth: "default",
      newBidHasPlus: true,
      searchPlaceholder: "Search procurement assets...",
      showBrandMark: true,
      showFab: false,
      showHeaderDot: true,
      showHeaderUserMeta: true,
      showSidebarProfile: false,
      topNavActive: "Network",
    };
  }

  if (pathname.startsWith("/pipeline")) {
    return {
      contentWidth: "standard",
      headerSearchWidth: "compact",
      newBidHasPlus: true,
      searchPlaceholder: "Global Search...",
      showBrandMark: true,
      showFab: false,
      showHeaderDot: true,
      showHeaderUserMeta: false,
      showSidebarProfile: true,
      topNavActive: undefined,
    };
  }

  if (pathname.startsWith("/bids")) {
    return {
      contentWidth: "standard",
      headerSearchWidth: "wide",
      newBidHasPlus: true,
      searchPlaceholder: "Search across procurement portals...",
      showBrandMark: true,
      showFab: false,
      showHeaderDot: false,
      showHeaderUserMeta: false,
      showSidebarProfile: false,
      topNavActive: "Agent Status",
    };
  }

  return {
    contentWidth: "wide",
    headerSearchWidth: "wide",
    newBidHasPlus: false,
    searchPlaceholder: "Search procurement data...",
    showBrandMark: false,
    showFab: true,
    showHeaderDot: false,
    showHeaderUserMeta: false,
    showSidebarProfile: false,
    topNavActive: "Global View",
  };
}
