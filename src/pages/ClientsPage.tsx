import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Building2 } from "lucide-react";
import { api, type Client } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";

export function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setClients(await api.listClients());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clients</h1>
          <p className="text-sm text-muted-foreground">
            Organizations we license to. Open a client to issue or manage licenses.
          </p>
        </div>
        <AddClientDialog onCreated={load} />
      </header>

      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error} — is the backend running on <code>VITE_API_BASE</code>?
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>App</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    Loading…
                  </TableCell>
                </TableRow>
              ) : clients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No clients yet. Add one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                clients.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <Link
                        to={`/clients/${c.id}`}
                        className="font-medium text-primary hover:underline flex items-center gap-2"
                      >
                        <Building2 className="h-4 w-4" />
                        {c.companyName}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{c.companyType || "—"}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {[c.firstName, c.lastName].filter(Boolean).join(" ") || c.email || "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{c.appName || "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(c.createdAt)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

/** Dialog to create a client. Only companyName is required. */
function AddClientDialog({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    companyName: "",
    companyType: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    appName: "",
    appLink: "",
    notes: "",
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit() {
    setSaving(true);
    setError(null);
    try {
      await api.createClient({ ...form, companyName: form.companyName });
      setOpen(false);
      setForm({ ...form, companyName: "" });
      onCreated();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> Add client
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add client</DialogTitle>
          <DialogDescription>
            Company + contact details, for our records only. None of this goes into a license.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Company name *" className="col-span-2">
            <Input value={form.companyName} onChange={set("companyName")} placeholder="Acme Corp" />
          </Field>
          <Field label="Company type">
            <Input value={form.companyType} onChange={set("companyType")} placeholder="enterprise" />
          </Field>
          <Field label="App name">
            <Input value={form.appName} onChange={set("appName")} placeholder="Acme Wallet" />
          </Field>
          <Field label="First name">
            <Input value={form.firstName} onChange={set("firstName")} />
          </Field>
          <Field label="Last name">
            <Input value={form.lastName} onChange={set("lastName")} />
          </Field>
          <Field label="Email">
            <Input value={form.email} onChange={set("email")} placeholder="ada@acme.example" />
          </Field>
          <Field label="Phone">
            <Input value={form.phone} onChange={set("phone")} />
          </Field>
          <Field label="App link" className="col-span-2">
            <Input value={form.appLink} onChange={set("appLink")} placeholder="https://…" />
          </Field>
          <Field label="Notes" className="col-span-2">
            <Textarea value={form.notes} onChange={set("notes")} />
          </Field>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!form.companyName || saving}>
            {saving ? "Saving…" : "Create client"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
