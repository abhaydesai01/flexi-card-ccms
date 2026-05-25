import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { getBankContext, productsForBank, useActiveBankId, useBanks } from "@/lib/store";
import { ArrowUpRight, Building2, CreditCard, TrendingUp, Wallet } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Card Management System" },
      { name: "description", content: "Overview of onboarded banks and card products." },
    ],
  }),
  component: Dashboard,
});

function Stat({ icon: Icon, label, value, hint }: { icon: typeof CreditCard; label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
        <Icon className="h-4 w-4 text-accent" />
      </div>
      <div className="mt-3 text-2xl font-semibold text-foreground">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

function Dashboard() {
  const banks = useBanks();
  const activeBankId = useActiveBankId();
  const activeBank = getBankContext(banks, activeBankId);
  const enabledProducts = productsForBank(activeBank);

  return (
    <>
      <PageHeader
        title={`${activeBank.name} — Dashboard`}
        description={`Configuring ${enabledProducts.length} product${enabledProducts.length === 1 ? "" : "s"} for ${activeBank.legalName || activeBank.name}.`}
        action={
          <Link
            to="/banks"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
          >
            <Building2 className="h-4 w-4" /> Manage banks
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Stat icon={Building2} label="Onboarded banks" value={String(banks.length)} hint="Issuers in this tenant" />
        <Stat icon={CreditCard} label="Active products" value={String(enabledProducts.length)} hint={activeBank.name} />
        <Stat icon={Wallet} label="Currencies" value={String(new Set(enabledProducts.map((p) => p.currency.split(" ")[0])).size || 0)} hint="In this bank" />
        <Stat icon={TrendingUp} label="Cardholder types" value="2" hint="Customer & Staff" />
      </div>

      {enabledProducts.length === 0 && (
        <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center">
          <CreditCard className="h-6 w-6 mx-auto text-muted-foreground" />
          <div className="mt-2 text-sm font-medium">No products enabled for {activeBank.name}</div>
          <Link to="/banks" className="inline-block mt-3 text-sm text-accent">Enable products →</Link>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {enabledProducts.map((p) => (
          <Link
            key={p.id}
            to="/products/$productId"
            params={{ productId: p.id }}
            className="group rounded-xl border border-border bg-card hover:border-accent/60 hover:shadow-sm transition-all overflow-hidden"
          >
            <div className="p-5 bg-gradient-to-br from-primary to-primary/85 text-primary-foreground relative">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-widest opacity-70">{p.shortName}</div>
                  <div className="mt-1 text-lg font-semibold">{p.name}</div>
                </div>
                <ArrowUpRight className="h-4 w-4 opacity-60 group-hover:opacity-100 transition" />
              </div>
              <div className="mt-6 flex items-end justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-widest opacity-60">Ceiling</div>
                  <div className="text-sm font-medium">{p.creditCeiling}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-widest opacity-60">Currency</div>
                  <div className="text-sm font-medium">{p.currency}</div>
                </div>
              </div>
            </div>
            <div className="p-5 space-y-2.5 text-sm">
              <Row k="Type" v={p.type} />
              <Row k="Cut-off" v={p.cutOff} />
              <Row k="Due date" v={p.dueDate} />
              <Row k="Min payment" v={p.minPayment} />
              <Row k="Outstanding APR" v={`${p.interestOutstanding.customer} C · ${p.interestOutstanding.staff} S`} />
              <Row k="Reward" v={p.reward} />
              <div className="pt-3 flex flex-wrap gap-1.5">
                {p.highlights.map((h) => (
                  <span key={h} className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-secondary text-secondary-foreground">
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-foreground text-right">{v}</span>
    </div>
  );
}
