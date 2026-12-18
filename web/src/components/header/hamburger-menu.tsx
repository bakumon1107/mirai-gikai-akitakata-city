"use client";

import { ExternalLink, Menu } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { buildPcNavItems } from "@/components/layouts/navigation/nav-items";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { siteConfig } from "@/config/site.config";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import { routes } from "@/lib/routes";
import { RubyToggle } from "@/lib/rubyful";
import { TextSizeToggle } from "@/lib/text-size";

interface HamburgerMenuProps {
  sessions: CouncilSession[];
}

export function HamburgerMenu({ sessions }: HamburgerMenuProps) {
  const isArchiveLayout = siteConfig.homeLayout === "archive";
  const sessionsWithSlug = sessions.filter((s) => s.slug);
  const navItems = buildPcNavItems(
    siteConfig.features,
    siteConfig.executiveTitle
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10"
          aria-label="メニューを開く"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56" align="end">
        <div className="flex flex-col gap-3">
          {navItems.length > 1 && (
            <ul
              className={
                isArchiveLayout
                  ? "flex flex-col divide-y divide-mirai-border pc:hidden"
                  : "flex flex-col divide-y divide-mirai-border"
              }
            >
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href as Route}
                    className="block px-1 py-2 text-sm font-medium text-mirai-text hover:text-primary-accent transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-col gap-3">
            <RubyToggle />
            <TextSizeToggle />
          </div>

          {siteConfig.menuExternalLinks.length > 0 && (
            <ul className="flex flex-col border-t border-mirai-border pt-3">
              {siteConfig.menuExternalLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-1 py-1 text-sm text-mirai-text-secondary hover:text-primary-accent transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}

          {!isArchiveLayout &&
            siteConfig.features.bills &&
            sessionsWithSlug.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-mirai-text-muted mb-1">
                  議案一覧
                </p>
                <ul className="flex flex-col gap-1">
                  {sessionsWithSlug.map((session) => (
                    <li key={session.id}>
                      <Link
                        href={routes.sessionBills(session.slug ?? "") as Route}
                        className="block text-sm py-1 hover:underline"
                      >
                        {session.name}の議案一覧
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
