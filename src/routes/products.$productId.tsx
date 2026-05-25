import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { getProduct } from "@/lib/products";
import { ADMIN_CONTEXT_ID, getBankContext, productsForBank, useActiveBankId, useBanks } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";


export const Route = createFileRoute("/products/$productId")({
  head: ({ params }) => {
    const p = getProduct(params.productId);
    return {
      meta: [
        { title: `${p?.name ?? "Product"} — Configuration` },
        { name: "description", content: `Configure parameters for ${p?.name ?? "the card product"}.` },
      ],
    };
  },
  loader: ({ params }) => {
    const p = getProduct(params.productId);
    if (!p) throw notFound();
    return { product: p };
  },
  notFoundComponent: () => (
    <>
      <div className="text-center py-20">
        <h1 className="text-xl font-semibold">Product not found</h1>
        <Link to="/" className="text-accent text-sm mt-2 inline-block">Back to dashboard</Link>
      </div>
    </>
  ),
  component: ProductPage,
});

function Field({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  const [v, setV] = useState(value);
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      <div className="relative">
        <Input value={v} onChange={(e) => setV(e.target.value)} className="bg-card" />
        {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card p-5">
      <h2 className="text-sm font-semibold tracking-tight text-foreground mb-4">{title}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
    </section>
  );
}

function ProductPage() {
  const { product } = Route.useLoaderData();
  const banks = useBanks();
  const activeBankId = useActiveBankId();
  const activeBank = getBankContext(banks, activeBankId);
  const bankProducts = productsForBank(activeBank);
  const enabledHere = activeBank.id === ADMIN_CONTEXT_ID || activeBank.enabledProductIds.includes(product.id);

  return (
    <>
      <PageHeader
        title={product.name}
        description={`${product.type} · ${product.currency} · ${activeBank.name}`}
        action={
          <div className="flex gap-2 flex-wrap">
            {bankProducts.map((p) => (
              <Link
                key={p.id}
                to="/products/$productId"
                params={{ productId: p.id }}
                className={`text-xs px-3 py-1.5 rounded-md border ${
                  p.id === product.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {p.shortName}
              </Link>
            ))}
          </div>
        }
      />
      {!enabledHere && (
        <div className="mb-5 rounded-md border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-foreground">
          This product is not enabled for <strong>{activeBank.name}</strong>.{" "}
          <Link to="/banks" className="text-accent underline">Enable it →</Link>
        </div>
      )}


      <section className="mb-5 rounded-lg border border-accent/30 bg-gradient-to-br from-accent/5 to-transparent p-5">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-accent/15 text-accent font-semibold">
            {product.shortName}
          </span>
          <span className="text-xs text-muted-foreground">{product.segment}</span>
        </div>
        <p className="text-sm text-foreground font-medium">{product.tagline}</p>
        <ul className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
          {product.differentiators.map((d: string, i: number) => (
            <li key={i} className="text-xs text-muted-foreground flex gap-2 rounded-md border border-border bg-card p-2.5">
              <span className="text-accent font-bold">{String(i + 1).padStart(2, "0")}</span>
              <span>{d}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground mr-1 self-center">Supported currencies:</span>
          {product.supportedCurrencies.map((c: string) => (
            <span key={c} className="text-[10px] font-mono px-2 py-0.5 rounded bg-secondary text-secondary-foreground border border-border">
              {c}
            </span>
          ))}
        </div>
      </section>

      <div className="space-y-5">
        <Section title="Core parameters">
          <Field label="Product Type" value={product.type} />
          <Field label="Currency" value={product.currency} />
          <Field label="Credit Limit Ceiling" value={product.creditCeiling} />
          <Field label="Minimum Monthly Payment" value={product.minPayment} />
          <Field label="Cut-Off Date" value={product.cutOff} />
          <Field label="Due Date" value={product.dueDate} />
        </Section>

        <Section title="Transaction limits">
          <Field label="Daily POS Limit" value={product.posLimit} />
          <Field label="Daily ATM Limit" value={product.atmLimit} />
          <Field label="E-Commerce Limit" value={product.ecomLimit} />
        </Section>

        <Section title="Interest (Customer)">
          <Field label="Outstanding Balance" value={product.interestOutstanding.customer} />
          <Field label="Cash (from txn date)" value={product.interestCash.customer} />
          <Field label="Interest on overdue interest (compound)" value="2.50%" suffix="per month" />
          <Field label="Compounding frequency" value="Monthly" />
        </Section>

        <Section title="Interest (Staff)">
          <Field label="Outstanding Balance" value={product.interestOutstanding.staff} />
          <Field label="Cash (from txn date)" value={product.interestCash.staff} />
          <Field label="Interest on overdue interest (compound)" value="1.50%" suffix="per month" />
          <Field label="Compounding frequency" value="Monthly" />
        </Section>

        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold tracking-tight text-foreground mb-2">Interest-on-Interest (Compound)</h2>
          <p className="text-sm text-muted-foreground mb-3">
            When a cardholder pays after the due date (e.g. 75 days), the unpaid interest from the prior
            cycle is rolled into a new accruing balance. From the next cycle, interest is also charged on
            that overdue interest at the configured compound rate, separate from principal.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-md border border-border p-3">
              <div className="uppercase tracking-widest text-muted-foreground text-[10px]">Trigger</div>
              <div className="mt-1 font-medium">Unpaid interest after due date</div>
            </div>
            <div className="rounded-md border border-border p-3">
              <div className="uppercase tracking-widest text-muted-foreground text-[10px]">Grace before compounding</div>
              <div className="mt-1 font-medium">0 days (next cycle)</div>
            </div>
            <div className="rounded-md border border-border p-3">
              <div className="uppercase tracking-widest text-muted-foreground text-[10px]">Cap</div>
              <div className="mt-1 font-medium">3 cycles, then write-off review</div>
            </div>
          </div>
        </section>

        {product.id === "product-b" && (
          <section className="rounded-lg border border-accent/40 bg-accent/5 p-5">
            <h2 className="text-sm font-semibold tracking-tight text-foreground mb-3">EMI / Installment configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Minimum txn amount (Customer)" value="USD 100" />
              <Field label="Minimum txn amount (Staff)" value="USD 50" />
              <Field label="Allowed tenors (months)" value="3, 6, 9, 12, 18, 24" />
              <Field label="Default tenor" value="6 months" />
              <Field label="EMI interest rate (Customer)" value="18.00%" suffix="APR" />
              <Field label="EMI interest rate (Staff)" value="12.00%" suffix="APR" />
              <Field label="Processing fee" value="1.5%" suffix="of txn amount" />
              <Field label="Pre-closure fee" value="2.0%" suffix="of outstanding" />
              <Field label="First EMI starts" value="Next billing cycle" />
              <Field label="Eligible currencies" value="USD, EUR, GBP, AED, SAR" />
            </div>
            <div className="mt-4 rounded-md border border-border p-3 text-xs">
              <div className="uppercase tracking-widest text-muted-foreground text-[10px] mb-2">Sample schedule — USD 1,200 over 6 months @ 18% APR (Customer)</div>
              <div className="grid grid-cols-3 gap-2 font-mono">
                <div>EMI / month: <span className="text-foreground font-semibold">USD 210.86</span></div>
                <div>Total interest: <span className="text-foreground font-semibold">USD 65.16</span></div>
                <div>Total payable: <span className="text-foreground font-semibold">USD 1,265.16</span></div>
              </div>
            </div>
          </section>
        )}

        <Section title="Rewards & alerts">
          <Field label="Reward Program" value={product.reward} />
          <Field label="SMS — Local (Customer)" value={product.smsLocal.customer} />
          <Field label="SMS — Local (Staff)" value={product.smsLocal.staff} />
          <Field label="SMS — International (Customer)" value={product.smsIntl.customer} />
          <Field label="SMS — International (Staff)" value={product.smsIntl.staff} />
        </Section>

        {product.id === "product-c" && (
          <section className="rounded-lg border border-accent/40 bg-accent/5 p-5">
            <h2 className="text-sm font-semibold tracking-tight text-foreground mb-2">Customized Provisional Interest</h2>
            <p className="text-sm text-muted-foreground">
              No interest in the first cycle (grace). From the second cycle, full payment waives interest;
              minimum payment triggers split-period interest; no payment results in full interest plus penalty.
              Interest is calculated per balance component (Cash, Purchases, Fees, Penalties) and can use
              different rates per component (e.g., 50% on cash, 36% on purchases).
            </p>
          </section>
        )}
      </div>
    </>
  );
}
