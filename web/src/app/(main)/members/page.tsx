import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { MembersListView } from "@/features/members/client/components/members-list-view";
import { getMembers } from "@/features/members/server/loaders/get-members";
import { toSafeExternalUrl } from "@/lib/utils/safe-url";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `議員一覧 | ${siteConfig.siteName}`,
  description: `${siteConfig.councilName}の議員一覧と議会での活動（一般質問・委員会発言）をまとめて確認できます。`,
};

export default async function MembersPage() {
  if (!siteConfig.features.members) {
    notFound();
  }

  const members = await getMembers();
  const safeXListUrl = toSafeExternalUrl(siteConfig.membersConfig.xListUrl);

  return (
    <Container className="py-8">
      <MembersListView
        members={members}
        councilName={siteConfig.councilName}
        hasDistricts={siteConfig.membersConfig.hasDistricts}
        xListUrl={safeXListUrl}
      />
    </Container>
  );
}
