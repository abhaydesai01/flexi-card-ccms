import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { ADMIN_CONTEXT, addBank, deleteBank, setActiveBank, updateBank, useActiveBankId, useBanks } from "@/lib/store";
import { products } from "@/lib/products";
import { Building2, Check, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/banks")({
  head: () => ({
    meta: [
      { title: "Banks — Card Management System" },
      { name: "description", content: "Onboard and manage issuer banks and the products they offer." },
    ],
  }),
  component: BanksPage,
});

function BanksPage() {
  const banks = useBanks();
  const activeBankId = useActiveBankId();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);

  return (
    <>
      <PageHeader
        title="Banks & Issuers"
        description="Onboard issuer banks, assign card products, and switch context to configure them."
        action={
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Onboard bank
          </button>
        }
      />

      {showForm && <OnboardForm onDone={() => setShowForm(false)} />}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-2">
        <div className={`rounded-xl border bg-card p-5 transition ${activeBankId === ADMIN_CONTEXT.id || !activeBankId ? "border-accent shadow-sm" : "border-border"}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-md bg-primary/10 text-primary grid place-items-center">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold">{ADMIN_CONTEXT.name}</div>
                <div className="text-xs text-muted-foreground">Default workspace · all products</div>
              </div>
            </div>
            {(activeBankId === ADMIN_CONTEXT.id || !activeBankId) && (
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-accent/10 text-accent">Active</span>
            )}
          </div>
          <div className="mt-4 text-[11px] uppercase tracking-widest text-muted-foreground">Available products</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {products.map((p) => (
              <span key={p.id} className="text-[11px] px-2 py-1 rounded border bg-primary text-primary-foreground border-primary">
                <Check className="inline h-3 w-3 mr-1 -mt-0.5" />
                {p.shortName}
              </span>
            ))}
          </div>
          <button
            onClick={() => {
              setActiveBank(ADMIN_CONTEXT.id);
              navigate({ to: "/" });
            }}
            className="mt-5 w-full h-9 rounded-md bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80"
          >
            Open admin dashboard
          </button>
        </div>
        {banks.map((b) => {
          const active = b.id === activeBankId;
          return (
            <div
              key={b.id}
              className={`rounded-xl border bg-card p-5 transition ${
                active ? "border-accent shadow-sm" : "border-border"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-md bg-primary/10 text-primary grid place-items-center">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{b.name}</div>
                    <div className="text-xs text-muted-foreground">{b.country} · BIN {b.bin}</div>
                  </div>
                </div>
                {active && (
                  <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-accent/10 text-accent">
                    Active
                  </span>
                )}
              </div>

              <div className="mt-4 text-[11px] uppercase tracking-widest text-muted-foreground">Enabled products</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {products.map((p) => {
                  const on = b.enabledProductIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() =>
                        updateBank(b.id, {
                          enabledProductIds: on
                            ? b.enabledProductIds.filter((x) => x !== p.id)
                            : [...b.enabledProductIds, p.id],
                        })
                      }
                      className={`text-[11px] px-2 py-1 rounded border transition ${
                        on
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card text-muted-foreground border-border hover:text-foreground"
                      }`}
                    >
                      {on && <Check className="inline h-3 w-3 mr-1 -mt-0.5" />}
                      {p.shortName}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setActiveBank(b.id);
                    navigate({ to: "/" });
                  }}
                  className="flex-1 h-9 rounded-md bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80"
                >
                  {active ? "Open dashboard" : "Switch & open"}
                </button>
                <Link
                  to="/banks/$bankId"
                  params={{ bankId: b.id }}
                  className="h-9 px-3 grid place-items-center rounded-md border border-border text-xs hover:text-foreground text-muted-foreground"
                >
                  Details
                </Link>
                <button
                  onClick={() => {
                    if (confirm(`Remove ${b.name}?`)) deleteBank(b.id);
                  }}
                  className="h-9 w-9 grid place-items-center rounded-md border border-border text-muted-foreground hover:text-destructive"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function OnboardForm({ onDone }: { onDone: () => void }) {
  const [form, setForm] = useState({
    name: "",
    legalName: "",
    country: "",
    contactEmail: "",
    bin: "",
    enabledProductIds: [] as string[],
  });

  const toggle = (id: string) =>
    setForm((f) => ({
      ...f,
      enabledProductIds: f.enabledProductIds.includes(id)
        ? f.enabledProductIds.filter((x) => x !== id)
        : [...f.enabledProductIds, id],
    }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!form.name) return;
        const b = addBank(form);
        setActiveBank(b.id);
        onDone();
      }}
      className="rounded-xl border border-accent/40 bg-accent/5 p-5 mb-5"
    >
      <h2 className="text-sm font-semibold mb-4">Onboard new bank</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Bank name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
        <Input label="Legal name" value={form.legalName} onChange={(v) => setForm({ ...form, legalName: v })} />
        <Input label="Country" value={form.country} onChange={(v) => setForm({ ...form, country: v })} />
        <Input label="Contact email" value={form.contactEmail} onChange={(v) => setForm({ ...form, contactEmail: v })} />
        <Input label="BIN" value={form.bin} onChange={(v) => setForm({ ...form, bin: v })} />
      </div>
      <div className="mt-4">
        <div className="text-[11px] uppercase tracking-widest text-muted-foreground mb-2">Enable products</div>
        <div className="flex flex-wrap gap-2">
          {products.map((p) => {
            const on = form.enabledProductIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(p.id)}
                className={`text-xs px-3 py-1.5 rounded border ${
                  on
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {p.shortName} · {p.currency.split(" ")[0]}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-5 flex gap-2 justify-end">
        <button
          type="button"
          onClick={onDone}
          className="h-9 px-4 rounded-md border border-border text-sm text-muted-foreground hover:text-foreground"
        >
          Cancel
        </button>
        <button type="submit" className="h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium">
          Onboard bank
        </button>
      </div>
    </form>
  );
}

function Input({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <input
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus:border-accent"
      />
    </div>
  );
}
