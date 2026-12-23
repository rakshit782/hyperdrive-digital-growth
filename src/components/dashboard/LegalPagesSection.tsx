import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, Loader2, Save } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { ErrorState } from "@/components/dashboard/crm/shared";
import { fetchSiteContent, saveSiteContent } from "@/services/siteContent";

// `draftKey`: where this page used to save, in this browser only. Offered as a draft until published.
const PAGES = [
  { key: "legal_privacy", label: "Privacy Policy", path: "/privacy", draftKey: "legal_privacy" },
  { key: "legal_terms", label: "Terms & Conditions", path: "/terms", draftKey: "legal_terms" },
  { key: "legal_refund", label: "Refund Policy", path: "/refund-policy", draftKey: "legal_refund" },
] as const;
type Page = (typeof PAGES)[number];

function LegalEditor({ page }: { page: Page }) {
  const [text, setText] = useState("");
  const [published, setPublished] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isDraft, setIsDraft] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const live = (await fetchSiteContent<{ html: string }>(page.key, true)).value?.html ?? "";
      const draft = live ? "" : localStorage.getItem(page.draftKey) || "";
      setPublished(live);
      setIsDraft(Boolean(draft));
      setText(live || draft);
    } catch (e: any) {
      setError(e.message || "Couldn't load this page.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!text.trim() && published && !confirm(`Remove your ${page.label} and show the original text built into the site?`)) return;
    setSaving(true);
    try {
      const saved = await saveSiteContent(page.key, text.trim() ? { html: text } : null);
      setPublished(saved.value?.html ?? "");
      setIsDraft(false);
      localStorage.removeItem(page.draftKey);
      toast.success(saved.value ? `${page.label} is live for all visitors` : `${page.label} now shows the original text`);
    } catch (e: any) {
      toast.error(e.message || `${page.label} was not saved`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-muted-foreground py-8">Loading...</p>;
  // No editor without the live text: saving a blank box would replace it.
  if (error) return <ErrorState message={error} onRetry={load} />;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {isDraft
          ? "This text was only saved in this browser and visitors can't see it yet. Save to publish it."
          : published
            ? "Visitors see the text below."
            : "Visitors see the original text built into the site. Anything you save here replaces all of it."}
      </p>
      <div>
        <Label htmlFor={page.key}>{page.label} content</Label>
        <Textarea
          id={page.key}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-[400px] font-mono text-sm mt-2"
          placeholder={`Enter the full ${page.label} here. You can use HTML tags for formatting.`}
        />
      </div>
      <div className="flex gap-2">
        <Button onClick={save} disabled={saving || (!text.trim() && !published)} className="flex-1">
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save and publish {page.label}
        </Button>
        <Button onClick={() => window.open(page.path, "_blank")} variant="outline">
          <Eye className="h-4 w-4 mr-2" />
          View live page
        </Button>
      </div>
    </div>
  );
}

export function LegalPagesSection() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground">Legal Pages</h2>
        <p className="text-muted-foreground mt-1">Manage your website's legal content</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit Legal Pages</CardTitle>
          <CardDescription>
            Update your Privacy Policy, Terms & Conditions, and Refund Policy pages. You can use HTML formatting.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={PAGES[0].key} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              {PAGES.map((p) => <TabsTrigger key={p.key} value={p.key}>{p.label}</TabsTrigger>)}
            </TabsList>
            {/* Kept mounted so switching tabs doesn't lose unsaved text */}
            {PAGES.map((p) => (
              <TabsContent key={p.key} value={p.key} forceMount className="data-[state=inactive]:hidden">
                <LegalEditor page={p} />
              </TabsContent>
            ))}
          </Tabs>

          <div className="mt-6 p-4 bg-muted rounded-lg">
            <h4 className="font-semibold mb-2">HTML Formatting Tips:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Use &lt;h2&gt; for section headings, &lt;h3&gt; for smaller ones</li>
              <li>• Use &lt;p&gt; for paragraphs</li>
              <li>• Use &lt;ul&gt; and &lt;li&gt; for bullet lists</li>
              <li>• Use &lt;strong&gt; for bold text and &lt;a href="..."&gt; for links</li>
              <li>• Scripts, styles and other tags are removed</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
