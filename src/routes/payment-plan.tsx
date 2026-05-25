import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { getBankContext, productsForBank, useActiveBankId, useBanks } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/payment-plan")({
  head: () => ({
    meta: [
      { title: "Payment Plan Setup — Card Management System" },
      { name: "description", content: "Configure installment plan eligibility per product and cardholder type." },
    ],
  }),
  component: PaymentPlanPage,
});

function PaymentPlanPage() {
  const banks = useBanks();
  const activeBankId = useActiveBankId();
  const activeBank = getBankContext(banks, activeBankId);
  const products = productsForBank(activeBank);
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  useEffect(() => {
    if (products.length && !products.some((p) => p.id === productId)) setProductId(products[0].id);
  }, [products, productId]);
  const [minAmountCustomer, setMinC] = useState("10000");
  const [minAmountStaff, setMinS] = useState("5000");
  const [installments, setInstallments] = useState("12");
  const [firstMonth, setFirstMonth] = useState("Next cycle");
  const [rate, setRate] = useState("18");

  if (!productId) {
    return (
      <>
        <PageHeader title="Payment Plan Setup" description={`No products enabled for ${activeBank.name}.`} />
      </>
    );
  }


  return (
    <>
      <PageHeader
        title="Payment Plan Setup"
        description="Define installment eligibility, term, and pricing per product."
        action={
          <div className="flex gap-2">
            {products.map((p) => (
              <button
                key={p.id}
                onClick={() => setProductId(p.id)}
                className={`text-xs px-3 py-1.5 rounded-md border ${
                  p.id === productId
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {p.shortName}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Eligibility & terms</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Min amount (Customer)" value={minAmountCustomer} onChange={setMinC} />
            <Field label="Min amount (Staff)" value={minAmountStaff} onChange={setMinS} />
            <Field label="Number of installments" value={installments} onChange={setInstallments} />
            <Field label="First payment month" value={firstMonth} onChange={setFirstMonth} />
            <Field label="Interest rate (% APR)" value={rate} onChange={setRate} />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-3">Preview</h2>
          <p className="text-xs text-muted-foreground">
            Eligible if transaction ≥ {minAmountCustomer} (Customer) / {minAmountStaff} (Staff).
            Split into {installments} installments starting {firstMonth.toLowerCase()} at {rate}% APR.
          </p>
          <div className="mt-4 space-y-2">
            {Array.from({ length: Math.min(Number(installments) || 0, 6) }).map((_, i) => (
              <div key={i} className="flex items-center justify-between text-sm border-t border-border pt-2">
                <span className="text-muted-foreground">Month {i + 1}</span>
                <span className="font-medium tabular-nums">≈ {(10000 / (Number(installments) || 1)).toFixed(2)}</span>
              </div>
            ))}
            {Number(installments) > 6 && (
              <div className="text-xs text-muted-foreground pt-2">+ {Number(installments) - 6} more…</div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (s: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
