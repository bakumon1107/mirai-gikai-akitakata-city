import "server-only";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type { CouncilMemberSummary } from "../../shared/types";
import { findActiveMembers } from "../repositories/member-repository";

export const getMembers = unstable_cache(
  async (): Promise<CouncilMemberSummary[]> => findActiveMembers(),
  ["council-members-list"],
  {
    revalidate: 600,
    tags: [CACHE_TAGS.MEMBERS],
  }
);
