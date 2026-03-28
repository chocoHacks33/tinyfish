"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icons";
import { getShellConfig, sidebarItems, topNavItems } from "@/lib/shell-config";
import styles from "./AppShell.module.css";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const config = getShellConfig(pathname);

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTop}>
          <div
            className={`${styles.brand} ${
              config.showBrandMark ? "" : styles.brandTextOnly
            }`}
          >
            {config.showBrandMark ? (
              <div className={styles.brandMark}>
                <Icon name="sparkle" />
              </div>
            ) : null}
            <div>
              <div className={styles.brandTitle}>AutoBidder AI</div>
              <div
                className={`${styles.brandSubtitle} ${
                  config.showBrandMark ? styles.brandSubtitleAccent : ""
                }`}
              >
                Sovereign Observer
              </div>
            </div>
          </div>

          <nav className={styles.sidebarNav} aria-label="Primary">
            {sidebarItems.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              if (item.disabled) {
                return (
                  <span
                    key={item.label}
                    aria-disabled="true"
                    className={styles.sidebarLinkDisabled}
                  >
                    <Icon className={styles.sidebarIcon} name={item.icon} />
                    <span className={styles.sidebarLabel}>{item.label}</span>
                  </span>
                );
              }

              return (
                <Link
                  key={item.label}
                  className={`${styles.sidebarLink} ${
                    isActive ? styles.sidebarLinkActive : ""
                  }`}
                  href={item.href}
                >
                  <Icon className={styles.sidebarIcon} name={item.icon} />
                  <span className={styles.sidebarLabel}>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={styles.sidebarFooter}>
          <button className={styles.newBidButton} type="button">
            {config.newBidHasPlus ? <Icon name="plus" /> : null}
            <span>New Bid</span>
          </button>

          <div className={styles.footerLinks}>
            <button className={styles.footerLink} type="button">
              <Icon className={styles.sidebarIcon} name="settings" />
              <span className={styles.footerLabel}>Settings</span>
            </button>
            <button className={styles.footerLink} type="button">
              <Icon className={styles.sidebarIcon} name="support" />
              <span className={styles.footerLabel}>Support</span>
            </button>
          </div>

          {config.showSidebarProfile ? (
            <div className={styles.profileRow}>
              <div className={styles.profileAvatar}>AC</div>
              <div>
                <div className={styles.profileName}>User Profile</div>
                <div className={styles.profileRole}>Senior Procurement</div>
              </div>
            </div>
          ) : null}
        </div>
      </aside>

      <div className={styles.mainColumn}>
        <header className={styles.topbar}>
          <div className={styles.topbarInner}>
            <div className={styles.topbarLeft}>
              <label
                className={`${styles.searchField} ${
                  config.headerSearchWidth === "compact"
                    ? styles.searchCompact
                    : config.headerSearchWidth === "default"
                      ? styles.searchDefault
                      : styles.searchWide
                }`}
              >
                <Icon className={styles.searchIcon} name="search" />
                <input
                  aria-label="Search procurement workspace"
                  placeholder={config.searchPlaceholder}
                  readOnly
                  type="text"
                />
              </label>

              <nav className={styles.topNav} aria-label="Workspace modes">
                {topNavItems.map((item) => (
                  <Link
                    key={item}
                    className={`${styles.topNavLink} ${
                      config.topNavActive === item ? styles.topNavLinkActive : ""
                    }`}
                    href="#"
                  >
                    {item}
                  </Link>
                ))}
              </nav>
            </div>

            <div className={styles.topbarActions}>
              <button className={styles.iconButton} type="button">
                <Icon name="bell" />
                {config.showHeaderDot ? <span className={styles.activeDot} /> : null}
              </button>
              <button className={styles.iconButton} type="button">
                <Icon name="robot" />
              </button>
              {config.showHeaderUserMeta ? (
                <div className={styles.headerUser}>
                  <div className={styles.headerUserCopy}>
                    <div className={styles.headerUserName}>Alex Chen</div>
                    <div className={styles.headerUserRole}>Senior Bid Manager</div>
                  </div>
                  <div className={styles.profileAvatar}>AC</div>
                </div>
              ) : (
                <button className={styles.iconButton} type="button">
                  <Icon name="user" />
                </button>
              )}
            </div>
          </div>
        </header>

        <div className={styles.contentViewport}>
          <div
            className={`${styles.contentFrame} ${
              config.contentWidth === "wide"
                ? styles.contentWide
                : styles.contentStandard
            }`}
          >
            {children}
          </div>
        </div>
      </div>

      {config.showFab ? (
        <button aria-label="Create new bid" className={styles.fab} type="button">
          <Icon name="plus" />
        </button>
      ) : null}
    </div>
  );
}
