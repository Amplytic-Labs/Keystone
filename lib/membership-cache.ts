import { useState, useEffect } from "react";
import { teams } from "@/components/common/SessionProvider";

/**
 * useMembershipCache — loads all team memberships for the current company
 * and caches them in a Map<userId, membershipId>.
 *
 * Used by screens that create rows FOR OTHER users and need to use
 * Role.member(membershipId) instead of Role.user(userId) for self-only
 * permissions. Role.member auto-revokes when the team membership is
 * deleted (offboarding), while Role.user persists forever.
 *
 * The cache loads ONCE when the screen mounts (or when companyId changes)
 * and is shared across all screens via the module-level cache.
 */

// Module-level cache — shared across all screens in the same company.
// Keyed by companyId, value is a Map<userId, membershipId>.
const companyMembershipCache = new Map<string, Map<string, string>>();
const companyMembershipLoading = new Map<string, Promise<Map<string, string>>>();

/**
 * Get the membership ID for a user in the given company.
 * Uses the shared cache — only loads from Appwrite once per company.
 */
export async function getMembershipId(companyId: string, userId: string): Promise<string | null> {
  let cache = companyMembershipCache.get(companyId);
  if (!cache) {
    // Load if not cached
    if (!companyMembershipLoading.has(companyId)) {
      companyMembershipLoading.set(
        companyId,
        (async () => {
          const membershipMap = new Map<string, string>();
          try {
            const res = await teams.listMemberships({ teamId: companyId });
            for (const m of res.memberships as any[]) {
              if (m.userId) membershipMap.set(m.userId, m.$id);
            }
            companyMembershipCache.set(companyId, membershipMap);
          } catch {}
          return membershipMap;
        })()
      );
    }
    cache = await companyMembershipLoading.get(companyId)!;
  }
  return cache.get(userId) || null;
}

/**
 * Invalidate the membership cache for a company (e.g. after a new
 * employee is invited or someone is terminated).
 */
export function invalidateMembershipCache(companyId?: string): void {
  if (companyId) {
    companyMembershipCache.delete(companyId);
    companyMembershipLoading.delete(companyId);
  } else {
    companyMembershipCache.clear();
    companyMembershipLoading.clear();
  }
}

/**
 * React hook that provides a membership lookup function.
 * Loads the cache on mount if not already loaded.
 */
export function useMembershipCache(companyId: string) {
  const [membershipMap, setMembershipMap] = useState<Map<string, string>>(new Map());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!companyId) {
      setMembershipMap(new Map());
      setLoaded(false);
      return;
    }

    let cancelled = false;
    (async () => {
      // Use the shared cache if available
      if (companyMembershipCache.has(companyId)) {
        if (!cancelled) {
          setMembershipMap(companyMembershipCache.get(companyId)!);
          setLoaded(true);
        }
        return;
      }

      // Load from Appwrite
      try {
        const res = await teams.listMemberships({ teamId: companyId });
        if (cancelled) return;
        const map = new Map<string, string>();
        for (const m of res.memberships as any[]) {
          if (m.userId) map.set(m.userId, m.$id);
        }
        companyMembershipCache.set(companyId, map);
        setMembershipMap(map);
        setLoaded(true);
      } catch {
        if (!cancelled) setLoaded(true);
      }
    })();

    return () => { cancelled = true; };
  }, [companyId]);

  const lookupMembership = (userId: string): string | null => {
    return membershipMap.get(userId) || null;
  };

  return { lookupMembership, loaded };
}
