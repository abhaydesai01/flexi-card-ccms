import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { getBankContext, productsForBank, useActiveBankId, useBanks } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/interest-calculator")({
  head: () => ({
    meta: [
      { title: "Interest Calculator — Card Management System" },
      { name: "description", content: "Simulate interest using Customized Provisional Interest logic." },
    ],
  }),
  component: CalculatorPage,
});

type Scenario = "full" | "minimum" | "none";

function CalculatorPage() {
  const banks = useBanks();
  const activeBankId = useActiveBankId();
  const activeBank = getBankContext(banks, activeBankId);
  const products = productsForBank(activeBank);
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  useEffect(() => {
    if (products.length && !products.some((p) => p.id === productId)) setProductId(products[0].id);
  }, [products, productId]);
  const [holder, setHolder] = useState<"Customer" | "Staff">("Customer");
  const [purchases, setPurchases] = useState(8000);
  const [cash, setCash] = useState(2000);
  const [fees, setFees] = useState(150);
  const [minPct, setMinPct] = useState(5);
  const [scenario, setScenario] = useState<Scenario>("minimum");
  const [cycle, setCycle] = useState(2);
  const [daysOverdue, setDaysOverdue] = useState(0);
  const [unpaidPrevInterest, setUnpaidPrevInterest] = useState(0);
  const [compoundRatePct, setCompoundRatePct] = useState(2.5);

  const product = products.find((p) => p.id === productId);

  const parseRate = (s: string) => parseFloat(s.replace(/[^0-9.]/g, "")) / 100 || 0;
  const monthlyOutstandingRate = !product
    ? 0
    : product.id === "product-c"
      ? parseRate(holder === "Customer" ? product.interestOutstanding.customer : product.interestOutstanding.staff) / 12
      : parseRate(holder === "Customer" ? product.interestOutstanding.customer : product.interestOutstanding.staff);
  const monthlyCashRate = !product
    ? 0
    : product.id === "product-c"
      ? parseRate(holder === "Customer" ? product.interestCash.customer : product.interestCash.staff) / 12
      : parseRate(holder === "Customer" ? product.interestCash.customer : product.interestCash.staff);


  const result = useMemo(() => {
    const total = purchases + cash + fees;
    const minPayment = (total * minPct) / 100;

    // Interest-on-interest (compound): applied whenever there's unpaid prior interest + overdue days
    const monthlyCompoundRate = compoundRatePct / 100;
    const compoundPeriods = Math.max(daysOverdue / 30, 0);
    const compoundInterest =
      unpaidPrevInterest > 0 && compoundPeriods > 0
        ? unpaidPrevInterest * (Math.pow(1 + monthlyCompoundRate, compoundPeriods) - 1)
        : 0;

    // Cycle 1 grace
    if (cycle === 1) {
      return {
        total,
        minPayment,
        cashInterest: 0,
        purchaseInterest: 0,
        feeInterest: 0,
        compoundInterest,
        penalty: 0,
        grandInterest: compoundInterest,
        note: "Grace period — no fresh interest in first cycle. Compound interest still applies on any overdue prior interest.",
      };
    }

    if (scenario === "full") {
      return {
        total,
        minPayment,
        cashInterest: cash * monthlyCashRate,
        purchaseInterest: 0,
        feeInterest: 0,
        compoundInterest,
        penalty: 0,
        grandInterest: cash * monthlyCashRate + compoundInterest,
        note: "Full payment waives interest on purchases & fees. Cash still accrues from txn date; overdue prior interest still compounds.",
      };
    }

    if (scenario === "minimum") {
      const remaining = Math.max(total - minPayment, 0);
      const purchaseRemaining = Math.max(purchases - (minPayment * purchases) / total, 0);
      const feeRemaining = Math.max(fees - (minPayment * fees) / total, 0);
      return {
        total,
        minPayment,
        cashInterest: cash * monthlyCashRate,
        purchaseInterest: purchaseRemaining * monthlyOutstandingRate * 0.5,
        feeInterest: feeRemaining * monthlyOutstandingRate * 0.5,
        compoundInterest,
        penalty: 0,
        grandInterest:
          cash * monthlyCashRate +
          purchaseRemaining * monthlyOutstandingRate * 0.5 +
          feeRemaining * monthlyOutstandingRate * 0.5 +
          compoundInterest,
        note: `Minimum paid: split-period interest on the remaining ${remaining.toFixed(2)}.`,
      };
    }

    // none
    const penalty = 25;
    return {
      total,
      minPayment,
      cashInterest: cash * monthlyCashRate,
      purchaseInterest: purchases * monthlyOutstandingRate,
      feeInterest: fees * monthlyOutstandingRate,
      compoundInterest,
      penalty,
      grandInterest:
        cash * monthlyCashRate +
        purchases * monthlyOutstandingRate +
        fees * monthlyOutstandingRate +
        penalty +
        compoundInterest,
      note: "No payment — full interest on every component plus late penalty and compound interest.",
    };
  }, [cycle, scenario, purchases, cash, fees, minPct, monthlyCashRate, monthlyOutstandingRate, daysOverdue, unpaidPrevInterest, compoundRatePct]);

  if (!product) {
    return (
      <>
        <PageHeader title="Interest Calculator" description={`No products enabled for ${activeBank.name}.`} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Interest Calculator"
        description={`${activeBank.name} — simulate the Customized Provisional Interest engine step by step.`}
      />


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-lg border border-border bg-card p-5 space-y-4">
          <h2 className="text-sm font-semibold tracking-tight">Inputs</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Product</Label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.shortName} — {p.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Cardholder</Label>
              <select
                value={holder}
                onChange={(e) => setHolder(e.target.value as "Customer" | "Staff")}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
              >
                <option>Customer</option>
                <option>Staff</option>
              </select>
            </div>
            <NumField label="Purchases" value={purchases} onChange={setPurchases} />
            <NumField label="Cash advances" value={cash} onChange={setCash} />
            <NumField label="Fees" value={fees} onChange={setFees} />
            <NumField label="Min payment %" value={minPct} onChange={setMinPct} />
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Cycle</Label>
              <select
                value={cycle}
                onChange={(e) => setCycle(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
              >
                <option value={1}>1 (grace)</option>
                <option value={2}>2+</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Payment scenario</Label>
              <select
                value={scenario}
                onChange={(e) => setScenario(e.target.value as Scenario)}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
              >
                <option value="full">Full payment</option>
                <option value="minimum">Minimum only</option>
                <option value="none">No payment</option>
              </select>
            </div>
          </div>

          <div className="pt-3 mt-2 border-t border-border">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Interest-on-interest (compound)</h3>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Unpaid prior interest" value={unpaidPrevInterest} onChange={setUnpaidPrevInterest} />
              <NumField label="Days overdue" value={daysOverdue} onChange={setDaysOverdue} />
              <NumField label="Compound rate (% / month)" value={compoundRatePct} onChange={setCompoundRatePct} />
            </div>
            <p className="text-[11px] text-muted-foreground mt-2">
              Example: unpaid interest 100, 75 days overdue, 2.5%/mo → ~6.40 charged on the interest itself (no principal).
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5 space-y-3">
          <h2 className="text-sm font-semibold tracking-tight">Breakdown</h2>
          <Row k="Total balance" v={result.total.toFixed(2)} />
          <Row k="Minimum payment due" v={result.minPayment.toFixed(2)} />
          <div className="h-px bg-border my-2" />
          <Row k="Cash interest" v={result.cashInterest.toFixed(2)} />
          <Row k="Purchase interest" v={result.purchaseInterest.toFixed(2)} />
          <Row k="Fee interest" v={result.feeInterest.toFixed(2)} />
          <Row k="Late penalty" v={result.penalty.toFixed(2)} />
          <Row k="Interest on overdue interest" v={result.compoundInterest.toFixed(2)} />
          <div className="h-px bg-border my-2" />
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Total interest charged</span>
            <span className="text-xl font-semibold text-accent">{result.grandInterest.toFixed(2)}</span>
          </div>
          <p className="text-xs text-muted-foreground border-l-2 border-accent pl-3 mt-3">{result.note}</p>
        </div>
      </div>
    </>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-foreground font-medium tabular-nums">{v}</span>
    </div>
  );
}
