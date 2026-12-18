import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { MemberDetailView } from "@/features/members/server/components/member-detail-view";
import { getMemberDetail } from "@/features/members/server/loaders/get-member-detail";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!siteConfig.features.members) {
    return { title: "ページが見つかりません" };
  }

  const { slug } = await params;
  const member = await getMemberDetail(slug);
  if (!member) {
    return { title: "議員が見つかりません" };
  }

  return {
    title: `${member.name} 議員 | ${siteConfig.siteName}`,
    description: `${siteConfig.councilName} ${member.name} 議員のプロフィール・一般質問・委員会での活動まとめ。`,
  };
}

export default async function MemberDetailPage({ params }: Props) {
  if (!siteConfig.features.members) {
    notFound();
  }

  const { slug } = await params;
  const member = await getMemberDetail(slug);
  if (!member) {
    notFound();
  }

  return (
    <Container className="py-8">
      <MemberDetailView member={member} />
    </Container>
  );
}
