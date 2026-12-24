// Content published from the dashboard (api/_lib/content-core.ts). `value` is null when nothing was
// published, and the page then shows the version built into the site.
import { useEffect, useState } from "react";
import { adminCall, publicCall } from "@/services/apiClient";

export type ContentKey = "legal_privacy" | "legal_terms" | "legal_refund" | "trackers" | "case_studies" | "pricing";
export interface SiteContent<T> { value: T | null; updated_at: string | null }

const loaded = new Map<ContentKey, Promise<SiteContent<any>>>();

/** One request per key and page load; `fresh` skips the copy already loaded (used by the dashboard editors). */
export function fetchSiteContent<T>(key: ContentKey, fresh = false): Promise<SiteContent<T>> {
  if (fresh || !loaded.has(key)) {
    const request = publicCall<SiteContent<T>>("content.get", { key });
    loaded.set(key, request);
    request.catch(() => { if (loaded.get(key) === request) loaded.delete(key); });
  }
  return loaded.get(key)!;
}

export async function saveSiteContent<T>(key: ContentKey, value: T | null): Promise<SiteContent<T>> {
  const saved = await adminCall<SiteContent<T>>("content.save", { key, value });
  loaded.set(key, Promise.resolve(saved));
  return saved;
}

/** Published content for a public page, or null while loading, when unpublished, or if it can't be loaded. */
export function useSiteContent<T>(key: ContentKey): SiteContent<T> | null {
  const [content, setContent] = useState<SiteContent<T> | null>(null);
  useEffect(() => {
    let active = true;
    fetchSiteContent<T>(key)
      .then((c) => { if (active) setContent(c); })
      .catch((e) => console.warn(`Published ${key} not loaded, showing the built-in version:`, e));
    return () => { active = false; };
  }, [key]);
  return content;
}
