"use client";

import {
  Building2,
  ChevronRight,
  ExternalLink,
  Globe,
  MapPin,
  Search,
  User,
  Users,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import type { CouncilMemberSummary } from "../../shared/types";
import { buildMemberExternalLinkItems } from "../../shared/utils/member-utils";

type Props = {
  members: CouncilMemberSummary[];
  councilName: string;
  hasDistricts: boolean;
  xListUrl: string | null;
};

export function MembersListView({
  members,
  councilName,
  hasDistricts,
  xListUrl,
}: Props) {
  const [selectedDistrict, setSelectedDistrict] = useState("すべて");
  const [selectedFaction, setSelectedFaction] = useState("すべて");
  const [keyword, setKeyword] = useState("");

  const districts = useMemo(() => {
    const unique = Array.from(
      new Set(members.map((m) => m.district).filter((d): d is string => !!d))
    );
    return unique.length > 0 ? ["すべて", ...unique] : [];
  }, [members]);

  const factions = useMemo(() => {
    const unique = Array.from(
      new Set(members.map((m) => m.factionName ?? "無所属"))
    );
    return unique.length > 1 ? ["すべて", ...unique] : [];
  }, [members]);

  const showDistrictFilter = hasDistricts && districts.length > 1;

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return members.filter((m) => {
      if (
        showDistrictFilter &&
        selectedDistrict !== "すべて" &&
        m.district !== selectedDistrict
      ) {
        return false;
      }
      const factionLabel = m.factionName ?? "無所属";
      if (selectedFaction !== "すべて" && factionLabel !== selectedFaction) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.nameKana ?? "").toLowerCase().includes(q) ||
        factionLabel.toLowerCase().includes(q) ||
        m.committees.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [members, showDistrictFilter, selectedDistrict, selectedFaction, keyword]);

  return (
    <div className="flex flex-col gap-6">
      <header className="rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-6 flex flex-col gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-accent bg-white/75 rounded-full px-3 py-1 w-fit">
          <Users className="size-3.5" aria-hidden />
          議員名簿・活動まとめ
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-mirai-text leading-snug">
          {councilName}の議員をさがす
        </h1>
        <p className="text-sm text-mirai-text-secondary leading-relaxed">
          {showDistrictFilter
            ? "お住まいの選挙区や会派・委員会から議員を探し、議会での一般質問や委員会での発言をまとめて確認できます。"
            : "会派や委員会から議員を探し、議会での一般質問や委員会での発言をまとめて確認できます。"}
        </p>
        {xListUrl && (
          <div className="pt-1">
            <a
              href={xListUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-mirai-text shadow-2xs hover:opacity-85 transition-opacity"
            >
              <Globe className="size-3.5 text-primary-accent" aria-hidden />
              {councilName}議員の公開 X リストを見る
              <ExternalLink
                className="size-3 text-mirai-text-muted"
                aria-hidden
              />
            </a>
          </div>
        )}
      </header>

      {members.length === 0 ? (
        <p className="text-sm text-mirai-text-muted">議員情報は準備中です。</p>
      ) : (
        <>
          <div className="rounded-2xl border border-mirai-border bg-white p-4 flex flex-col gap-3.5">
            <div className="flex items-center gap-2 rounded-full border border-mirai-border bg-mirai-surface px-4 py-2">
              <Search
                className="size-4 text-mirai-text-muted shrink-0"
                aria-hidden
              />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="議員名・会派・委員会で絞り込み"
                aria-label="議員名・会派・委員会で絞り込み"
                className="w-full bg-transparent text-sm text-mirai-text outline-none"
              />
            </div>

            {showDistrictFilter && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-mirai-text-secondary mr-1 inline-flex items-center gap-1">
                  <MapPin className="size-3.5" aria-hidden />
                  選挙区:
                </span>
                {districts.map((d) => (
                  <Button
                    key={d}
                    type="button"
                    size="sm"
                    variant={selectedDistrict === d ? "default" : "outline"}
                    aria-pressed={selectedDistrict === d}
                    onClick={() => setSelectedDistrict(d)}
                  >
                    {d}
                  </Button>
                ))}
              </div>
            )}

            {factions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-mirai-text-secondary mr-1 inline-flex items-center gap-1">
                  <Building2 className="size-3.5" aria-hidden />
                  会派:
                </span>
                {factions.map((f) => (
                  <Button
                    key={f}
                    type="button"
                    size="sm"
                    variant={selectedFaction === f ? "default" : "outline"}
                    aria-pressed={selectedFaction === f}
                    onClick={() => setSelectedFaction(f)}
                  >
                    {f}
                  </Button>
                ))}
              </div>
            )}
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((m) => {
              const snsLabels = buildMemberExternalLinkItems(
                null,
                m.externalLinks
              );
              return (
                <li key={m.id}>
                  <Link
                    href={routes.memberDetail(m.slug) as Route}
                    className="flex h-full flex-col gap-3 rounded-2xl border border-mirai-border bg-white p-5 hover:border-primary/50 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mirai-gradient-start text-primary-accent">
                          <User className="size-5" aria-hidden />
                        </div>
                        <div>
                          <p className="font-rounded text-base font-bold text-mirai-text">
                            {m.name}
                          </p>
                          {m.nameKana && (
                            <p className="text-[11px] text-mirai-text-muted">
                              {m.nameKana}
                            </p>
                          )}
                        </div>
                      </div>
                      {showDistrictFilter && m.district && (
                        <span className="rounded-full bg-archive-pill-bg px-2.5 py-0.5 text-[11px] font-bold text-archive-pill-text shrink-0">
                          {m.district}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-mirai-text-secondary flex flex-col gap-1">
                      <span>会派: {m.factionName ?? "無所属"}</span>
                      {m.committees.length > 0 && (
                        <span>委員会: {m.committees.join("・")}</span>
                      )}
                    </div>

                    {snsLabels.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1 border-t border-archive-divider">
                        {snsLabels.map((item) => (
                          <span
                            key={item.kind}
                            className="rounded-md bg-mirai-surface-grouped px-1.5 py-0.5 text-[10px] font-medium text-mirai-text-secondary"
                          >
                            {item.label}
                          </span>
                        ))}
                      </div>
                    )}

                    <span className="mt-auto pt-1 inline-flex items-center gap-1 text-xs font-medium text-primary-accent">
                      議会での活動を見る
                      <ChevronRight className="size-3.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {filtered.length === 0 && (
            <div className="rounded-2xl border border-mirai-border bg-white p-6 text-center text-xs text-mirai-text-secondary">
              条件に一致する議員がいませんでした。絞り込み条件を変更してください。
            </div>
          )}
        </>
      )}
    </div>
  );
}
