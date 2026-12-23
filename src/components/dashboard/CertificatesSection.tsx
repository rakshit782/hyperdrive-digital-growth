import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Plus, Pencil, X, RefreshCw, Trash2, Ban, CheckCircle, ExternalLink, Eye } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/dashboard/crm/shared";
import { certificateService, Certificate } from "@/services/certificateService";

const emptyForm = {
  certificate_id: "",
  student_name: "",
  email: "",
  role: "",
  department: "",
  city: "",
  start_date: "",
  end_date: "",
  issue_date: "",
  mentor_name: "",
  performance: "",
  dept_code: "",
};

export function CertificatesSection() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });
  const [bulkText, setBulkText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [regenerate, setRegenerate] = useState(false);
  const [tab, setTab] = useState("single");

  const startEdit = (c: Certificate) => {
    const d = (v?: string | null) => (v ? String(v).slice(0, 10) : "");
    setForm({
      certificate_id: c.certificate_id || "",
      student_name: c.student_name || "",
      email: c.email || "",
      role: c.role || "",
      department: c.department || "",
      city: c.city || "",
      start_date: d(c.start_date),
      end_date: d(c.end_date),
      issue_date: d(c.issue_date),
      mentor_name: c.mentor_name || "",
      performance: c.performance || "",
      dept_code: "",
    });
    setEditingId(c.id!);
    setRegenerate(false);
    setTab("single");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setRegenerate(false);
    setForm({ ...emptyForm });
  };

  const load = async () => {
    setLoading(true);
    try {
      const data = await certificateService.list();
      setCertificates(data.certificates || []);
      setLoadError("");
    } catch (e: any) {
      setLoadError(e.message || "Failed to load certificates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.student_name || !form.role || !form.start_date || !form.end_date) {
      toast.error("Name, role, start date and end date are required");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const { certificate } = await certificateService.update(editingId, { ...form, regenerate_id: regenerate });
        toast.success(`Certificate ${certificate.certificate_id} updated`);
        cancelEdit();
      } else {
        const { certificate } = await certificateService.create(form);
        toast.success(`Certificate ${certificate.certificate_id} created`);
        setForm({ ...emptyForm });
      }
      load();
    } catch (e: any) {
      toast.error(e.message || "Failed to save certificate");
    } finally {
      setSaving(false);
    }
  };

  const handleBulk = async () => {
    const lines = bulkText.split("\n").map((l) => l.trim()).filter(Boolean);
    const rows = lines.map((line) => {
      const [student_name, role, start_date, end_date, email, department, mentor_name, city, dept_code] =
        line.split(",").map((v) => (v || "").trim());
      return { student_name, role, start_date, end_date, email, department, mentor_name, city, dept_code };
    });
    const invalid = rows.filter((r) => !r.student_name || !r.role || !r.start_date || !r.end_date);
    if (rows.length === 0 || invalid.length > 0) {
      toast.error("Each line needs: Name, Role, Start date, End date");
      return;
    }
    setSaving(true);
    try {
      const res = await certificateService.bulkCreate(rows);
      toast.success(`${res.created} certificates created`);
      setBulkText("");
      load();
    } catch (e: any) {
      toast.error(e.message || "Bulk creation failed");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (cert: Certificate) => {
    try {
      await certificateService.setStatus(cert.id!, cert.status === "active" ? "revoked" : "active");
      load();
    } catch (e: any) {
      toast.error(e.message || "Failed to update status");
    }
  };

  const remove = async (cert: Certificate) => {
    if (!confirm(`Delete certificate ${cert.certificate_id}?`)) return;
    try {
      await certificateService.remove(cert.id!);
      toast.success("Certificate deleted");
      load();
    } catch (e: any) {
      toast.error(e.message || "Failed to delete");
    }
  };

  const field = (key: keyof typeof emptyForm, label: string, type = "text", placeholder = "") => (
    <div className="space-y-1">
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        type={type}
        placeholder={placeholder}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Internship Certificates</h2>
          <p className="text-muted-foreground mt-1">
            Issue certificates and let students verify them publicly.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.open("/verify-certificate", "_blank")}>
            <ExternalLink className="h-4 w-4 mr-2" />
            Verification page
          </Button>
          <Button variant="outline" onClick={load}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="single">{editingId ? "Edit certificate" : "Add certificate"}</TabsTrigger>
          <TabsTrigger value="bulk">Bulk add</TabsTrigger>
        </TabsList>

        <TabsContent value="single">
          <Card>
            <CardHeader>
              <CardTitle>{editingId ? "Edit certificate" : "New certificate"}</CardTitle>
              <CardDescription>
                Leave the certificate ID blank to generate one automatically: AMZ/CITY/CODE/YEAR/MONTH/IN/123456. City uses its first 3 letters (e.g. JAI); Code uses your custom code, else department initials, else GEN.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
                {field("student_name", "Student name")}
                {field("role", "Internship role", "text", "e.g. Amazon PPC Intern")}
                {field("start_date", "Start date", "date")}
                {field("end_date", "End date", "date")}
                {field("email", "Email (optional)", "email")}
                {field("city", "City", "text", "e.g. Jaipur")}
                {field("department", "Department (optional)")}
                {field("mentor_name", "Mentor (optional)")}
                {field("performance", "Performance (optional)", "text", "e.g. Excellent")}
                {field("issue_date", "Issue date (optional)", "date")}
                {field("dept_code", "ID code instead of GEN (optional)", "text", "e.g. PPC or MKT")}
                {field("certificate_id", "Certificate ID (optional)")}
                {editingId && (
                  <label className="md:col-span-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <input type="checkbox" checked={regenerate} onChange={(e) => setRegenerate(e.target.checked)} />
                    Generate a new certificate ID from city, code and start date
                  </label>
                )}
                <div className="md:col-span-2 flex gap-2">
                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4 mr-2" />
                    )}
                    {editingId ? "Save changes" : "Create certificate"}
                  </Button>
                  {editingId && (
                    <Button type="button" variant="outline" onClick={cancelEdit}>
                      <X className="h-4 w-4 mr-2" /> Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bulk">
          <Card>
            <CardHeader>
              <CardTitle>Bulk add</CardTitle>
              <CardDescription>
                One student per line: Name, Role, Start date (YYYY-MM-DD), End date, Email, Department, Mentor, City, ID code (optional)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                className="min-h-[200px] font-mono text-sm"
                placeholder={"Riya Sharma, Amazon PPC Intern, 2026-01-05, 2026-04-05, riya@mail.com, Advertising, Rahul, Jaipur"}
              />
              <Button onClick={handleBulk} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                Create all
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>Issued certificates ({certificates.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : loadError ? (
            <ErrorState message={loadError} onRetry={load} />
          ) : certificates.length === 0 ? (
            <p className="text-muted-foreground">No certificates issued yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Certificate ID</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {certificates.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono text-xs">{c.certificate_id}</TableCell>
                      <TableCell>{c.student_name}</TableCell>
                      <TableCell>{c.role}</TableCell>
                      <TableCell className="text-xs">
                        {String(c.start_date).slice(0, 10)} → {String(c.end_date).slice(0, 10)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={c.status === "active" ? "default" : "destructive"}>
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Preview certificate"
                          onClick={() =>
                            window.open(
                              `/verify-certificate?id=${encodeURIComponent(c.certificate_id)}`,
                              "_blank"
                            )
                          }
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" title="Edit" onClick={() => startEdit(c)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" title={c.status === "active" ? "Revoke" : "Reactivate"} onClick={() => toggleStatus(c)}>
                          {c.status === "active" ? (
                            <Ban className="h-4 w-4" />
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                        </Button>
                        <Button size="sm" variant="ghost" title="Delete" onClick={() => remove(c)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
