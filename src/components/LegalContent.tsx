import { createElement, Fragment, type ReactNode } from "react";
import { useSiteContent, type ContentKey } from "@/services/siteContent";

type LegalKey = Extract<ContentKey, `legal_${string}`>;

const STYLES: Record<string, string> = {
  h2: "text-2xl font-semibold text-slate-900 mt-8 mb-4 first:mt-0",
  h3: "text-xl font-semibold text-slate-900 mt-6 mb-3",
  h4: "text-lg font-semibold text-slate-900 mt-4 mb-2",
  p: "text-slate-600 leading-relaxed mb-4",
  ul: "list-disc pl-6 text-slate-600 space-y-2 mb-4",
  ol: "list-decimal pl-6 text-slate-600 space-y-2 mb-4",
  a: "text-primary hover:underline",
  li: "", strong: "", b: "", em: "", i: "", u: "", br: "", hr: "my-6", blockquote: "border-l-4 pl-4 text-slate-600 mb-4",
  table: "w-full text-left text-slate-600 mb-4", thead: "", tbody: "", tr: "border-b", th: "p-2", td: "p-2",
};
const DROP = new Set(["script", "style", "iframe", "object", "embed", "noscript", "template", "svg", "math", "head", "title"]);

/** Builds React elements from an allowlist of tags, so no attribute or script from the text reaches the page. */
function toReact(node: Node, key: number): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (!(node instanceof Element)) return null;
  let tag = node.tagName.toLowerCase();
  if (DROP.has(tag)) return null;
  if (tag === "h1") tag = "h2"; // the page already has its own h1
  if (tag === "br" || tag === "hr") return createElement(tag, { key, className: STYLES[tag] || undefined });
  const children = Array.from(node.childNodes).map(toReact)
    // React warns about whitespace text directly inside tables
    .filter((c) => !(/^(table|thead|tbody|tr)$/.test(tag) && typeof c === "string" && !c.trim()));
  if (!(tag in STYLES)) return createElement(Fragment, { key }, ...children);
  const href = tag === "a" ? node.getAttribute("href")?.trim() : undefined;
  return createElement(tag, {
    key,
    className: STYLES[tag] || undefined,
    ...(href && /^(https?:|mailto:|tel:|\/|#)/i.test(href) ? { href } : {}),
  }, ...children);
}

export function renderLegalHtml(html: string): ReactNode {
  // Plain text without tags: keep the author's paragraphs.
  if (!/<[a-z][^>]*>/i.test(html)) {
    return html.split(/\n\s*\n/).map((p, i) => <p key={i} className={`${STYLES.p} whitespace-pre-line`}>{p}</p>);
  }
  const doc = new DOMParser().parseFromString(html, "text/html");
  return Array.from(doc.body.childNodes).map(toReact);
}

/** The published text, or the built-in `children`. */
export function LegalBody({ contentKey, children }: { contentKey: LegalKey; children: ReactNode }) {
  const html = useSiteContent<{ html: string }>(contentKey)?.value?.html;
  return <>{html ? renderLegalHtml(html) : children}</>;
}

export function LegalUpdated({ contentKey, builtIn }: { contentKey: LegalKey; builtIn: string }) {
  const c = useSiteContent<{ html: string }>(contentKey);
  const date = c?.value && c.updated_at
    ? new Date(c.updated_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : builtIn;
  return <p className="text-slate-500 mb-12">Last updated: {date}</p>;
}
