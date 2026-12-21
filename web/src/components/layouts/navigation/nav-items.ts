import { siteConfig } from "@/config/site.config";
import { routes } from "@/lib/routes";

export type NavFeatures = {
  bills: boolean;
  generalQuestions: boolean;
  committeeMinutes: boolean;
  pressConferences: boolean;
  members?: boolean;
  /** 地域懇談会アーカイブ（安芸高田市版独自） */
  communityConsultations?: boolean;
  search: boolean;
};

export type NavItem = {
  href: string;
  label: string;
  alsoActiveOn?: RegExp;
  excludes?: RegExp;
};

export type MobileNavIcon =
  | "home"
  | "megaphone"
  | "users"
  | "user"
  | "landmark"
  | "messages"
  | "search";

export type MobileNavItem = NavItem & { icon: MobileNavIcon };

/** 会期ごとの一般質問一覧（/questions/latest は最新会期のここへリダイレクトされる） */
const SESSION_QUESTIONS_RE = /^\/sessions\/[^/]+\/questions(\/|$)/;

/** 一般質問タブを現在地とするページ（会期別一覧・定例会ごとの一覧・質問詳細） */
const QUESTIONS_ACTIVE_RE = /^(\/questions|\/sessions\/[^/]+\/questions)(\/|$)/;

/** 議案一覧の実体ページ（/bills はここへリダイレクトされる） */
const SESSION_BILLS_RE = /^\/sessions\/[^/]+\/bills(\/|$)/;

/** 地域懇談会（/community-consultations/latest は最新年度へリダイレクトされる） */
const COMMUNITY_CONSULTATIONS_RE = /^\/community-consultations(\/|$)/;

/**
 * PC 横並びグローバルナビの項目を有効パーツから組み立てる。
 */
export function buildPcNavItems(
  features: NavFeatures = siteConfig.features,
  executiveTitle: string = siteConfig.executiveTitle
): NavItem[] {
  const items: NavItem[] = [{ href: routes.home(), label: "ホーム" }];

  if (features.generalQuestions) {
    items.push({
      href: routes.questionsLatest(),
      label: "一般質問",
      alsoActiveOn: QUESTIONS_ACTIVE_RE,
    });
  }

  if (features.committeeMinutes) {
    items.push({ href: routes.committees(), label: "委員会" });
  }

  if (features.bills) {
    items.push({
      href: routes.bills(),
      label: "議案",
      alsoActiveOn: SESSION_BILLS_RE,
    });
  } else if (features.generalQuestions) {
    items.push({
      href: routes.sessions(),
      label: "定例会",
      excludes: SESSION_QUESTIONS_RE,
    });
  }

  if (features.members) {
    items.push({ href: routes.members(), label: "議員" });
  }

  if (features.pressConferences) {
    items.push({
      href: routes.pressConferences(),
      label: `${executiveTitle}会見`,
    });
  }

  if (features.communityConsultations) {
    items.push({
      href: routes.communityConsultationLatest(),
      label: "地域懇談会",
      alsoActiveOn: COMMUNITY_CONSULTATIONS_RE,
    });
  }

  return items;
}

/**
 * スマホのボトムナビの項目を有効パーツから組み立てる（最大5枠）。
 * 議員（members）は5枠に空きがある場合のみボトムナビへ自動配置し、
 * 5枠すべて埋まっている場合はヘッダーメニュー等から遷移する。
 */
export function buildMobileNavItems(
  features: NavFeatures = siteConfig.features
): MobileNavItem[] {
  const items: MobileNavItem[] = [
    { href: routes.home(), label: "ホーム", icon: "home" },
  ];

  if (features.pressConferences) {
    items.push({
      href: routes.pressConferences(),
      label: "会見",
      icon: "megaphone",
    });
  }

  if (features.committeeMinutes) {
    items.push({
      href: routes.committees(),
      label: "委員会",
      icon: "users",
    });
  }

  if (features.bills || features.generalQuestions) {
    items.push({
      href: routes.sessions(),
      label: "定例会",
      icon: "landmark",
    });
  }

  const maxBeforeSearch = features.search ? 4 : 5;
  if (features.members && items.length < maxBeforeSearch) {
    items.push({
      href: routes.members(),
      label: "議員",
      icon: "user",
    });
  }

  if (features.communityConsultations && items.length < maxBeforeSearch) {
    items.push({
      href: routes.communityConsultationLatest(),
      label: "懇談会",
      icon: "messages",
      alsoActiveOn: COMMUNITY_CONSULTATIONS_RE,
    });
  }

  if (features.search) {
    items.push({
      href: routes.search(),
      label: "さがす",
      icon: "search",
    });
  }

  return items;
}

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.alsoActiveOn?.test(pathname)) return true;
  if (item.excludes?.test(pathname)) return false;

  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
