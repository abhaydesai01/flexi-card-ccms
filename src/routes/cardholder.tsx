import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { getBankContext, productsForBank, useActiveBankId, useBanks } from "@/lib/store";
import { Eye, EyeOff, Wifi, Copy } from "lucide-react";

export const Route = createFileRoute("/cardholder")({
  head: () => ({
    meta: [
      { title: "Cardholder Profile — Card Management System" },
      { name: "description", content: "Applicable rates, limits, and fees based on cardholder type." },
    ],
  }),
  component: CardholderPage,
});

// Deterministic PAN per (bin, productId, holder)
function generatePan(bin: string, seed: string) {
  const safeBin = (bin || "453210").padStart(6, "4").slice(0, 6);
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const body = String(h).padStart(10, "0").slice(0, 10);
  return (safeBin + body).slice(0, 16);
}
function generateCvv(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 17 + seed.charCodeAt(i)) >>> 0;
  return String((h % 900) + 100);
}
function maskPan(pan: string) {
  return "•••• •••• •••• " + pan.slice(-4);
}
function formatPan(pan: string) {
  return pan.match(/.{1,4}/g)?.join(" ") ?? pan;
}

type HolderType = "Customer" | "Staff";
interface Cardholder {
  id: string;
  name: string;
  type: HolderType;
  refId: string;
  dept: string;
  email: string;
  phone: string;
  status: "Active" | "Blocked" | "Pending";
  joined: string;
}

const cardholders: Cardholder[] = [
  { id: "ch-1", name: "AHMED S. NABIL", type: "Customer", refId: "CUST-9831-44210", dept: "Retail Banking · Cairo Branch", email: "ahmed.nabil@example.com", phone: "+20 100 123 4567", status: "Active", joined: "2024-03-12" },
  { id: "ch-2", name: "MARIAM K. HASSAN", type: "Staff", refId: "EMP-2026-00471", dept: "Cards Operations · Head Office", email: "m.hassan@mssbank.com", phone: "+20 100 998 1122", status: "Active", joined: "2022-08-01" },
  { id: "ch-3", name: "OMAR T. RIZK", type: "Customer", refId: "CUST-7712-30041", dept: "Private Banking · Alexandria", email: "omar.rizk@example.com", phone: "+20 122 778 5510", status: "Active", joined: "2023-11-20" },
  { id: "ch-4", name: "NOURA A. EL-SAYED", type: "Customer", refId: "CUST-5519-77123", dept: "Mass Market · Giza", email: "noura.elsayed@example.com", phone: "+20 111 332 8890", status: "Blocked", joined: "2021-06-15" },
  { id: "ch-5", name: "TAREK M. FAROUK", type: "Staff", refId: "EMP-2024-00088", dept: "Risk & Compliance · Head Office", email: "t.farouk@mssbank.com", phone: "+20 100 445 6677", status: "Active", joined: "2020-02-10" },
  { id: "ch-6", name: "SALMA H. IBRAHIM", type: "Customer", refId: "CUST-4422-19087", dept: "SME Banking · Cairo", email: "salma.ibrahim@example.com", phone: "+20 122 110 9088", status: "Pending", joined: "2026-04-02" },
];

function CardholderPage() {
  const [selectedId, setSelectedId] = useState<string>(cardholders[0].id);
  const selected = cardholders.find((c) => c.id === selectedId) ?? cardholders[0];
  const holder: HolderType = selected.type;
  const banks = useBanks();
  const activeBankId = useActiveBankId();
  const activeBank = getBankContext(banks, activeBankId);
  const bankProducts = productsForBank(activeBank);

  const [productId, setProductId] = useState(bankProducts[0]?.id ?? "");
  const product = bankProducts.find((p) => p.id === productId) ?? bankProducts[0];

  const [reveal, setReveal] = useState(false);
  const productCurrencies = useMemo(
    () => product?.supportedCurrencies ?? ["USD"],
    [product?.id],
  );
  const [billingCurrency, setBillingCurrency] = useState<string>(productCurrencies[0] ?? "USD");
  useEffect(() => {
    if (!productCurrencies.includes(billingCurrency)) {
      setBillingCurrency(productCurrencies[0] ?? "USD");
    }
  }, [productCurrencies, billingCurrency]);

  const isStaff = holder === "Staff";
  const holderName = selected.name;
  const holderId = selected.refId;
  const holderDept = selected.dept;

  const pan = useMemo(
    () => (product ? generatePan(activeBank?.bin ?? "453210", `${activeBank?.id}-${product.id}-${selected.id}`) : ""),
    [activeBank, product, selected.id],
  );
  const cvv = useMemo(
    () => (product ? generateCvv(`${activeBank?.id}-${product.id}-${selected.id}`) : ""),
    [activeBank, product, selected.id],
  );
  const expMonth = product ? ((product.id.charCodeAt(product.id.length - 1) % 12) + 1).toString().padStart(2, "0") : "00";
  const expYear = "29";

  // Network: alternate per product so we can showcase Visa & Mastercard
  const network: "VISA" | "MASTERCARD" = product?.id === "product-b" ? "MASTERCARD" : "VISA";

  if (!product) {
    return (
      <>
        <PageHeader title="Cardholder Profile" description={`${activeBank.name} has no products enabled.`} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Cardholder Profile"
        description={`${activeBank.name} — preview the rates, limits, and fees a cardholder will see.`}
      />

      {/* Cardholders list */}
      <div className="mb-5 rounded-lg border border-border bg-card overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-border flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Cardholders</div>
            <div className="text-xs text-muted-foreground">{cardholders.length} on file · click to view details</div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 p-3">
          {cardholders.map((c) => {
            const active = c.id === selected.id;
            const initials = c.name.split(" ").map((s) => s[0]).slice(0, 2).join("");
            return (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`text-left rounded-md border p-3 transition-colors ${
                  active
                    ? "border-accent bg-accent/10"
                    : "border-border bg-card hover:border-accent/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold ${
                    c.type === "Staff" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-blue-500/15 text-blue-700 dark:text-blue-300"
                  }`}>{initials}</div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{c.name}</div>
                    <div className="text-[11px] text-muted-foreground font-mono truncate">{c.refId}</div>
                  </div>
                  <span className={`text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded ${
                    c.status === "Active" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" :
                    c.status === "Blocked" ? "bg-red-500/15 text-red-700 dark:text-red-300" :
                    "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  }`}>{c.status}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{c.type}</span>
                  <span className="truncate ml-2">{c.dept}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected holder detail */}
      <div className="mb-5 rounded-lg border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Cardholder classification</div>
            <div className="mt-1 flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                  isStaff
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                    : "bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {isStaff ? "STAFF / EMPLOYEE" : "CUSTOMER / RETAIL"}
              </span>
              <span className="text-xs text-muted-foreground">
                {isStaff
                  ? "Subsidised rates apply — internal HR verification required."
                  : "Standard public pricing applies."}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-sm">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{isStaff ? "Employee ID" : "Customer ID"}</div>
                <div className="font-mono text-foreground">{holderId}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Holder name</div>
                <div className="text-foreground">{holderName}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{isStaff ? "Department" : "Segment"}</div>
                <div className="text-foreground">{holderDept}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Email</div>
                <div className="text-foreground truncate">{selected.email}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Phone</div>
                <div className="text-foreground font-mono">{selected.phone}</div>
              </div>
            </div>
          </div>
        </div>
      </div>



      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* Visa / Mastercard credit card */}
        <div className="lg:col-span-1">
          <CreditCardVisual
            bankName={activeBank.name}
            productName={product.shortName}
            currency={billingCurrency}
            holderName={holderName}
            pan={pan}
            cvv={cvv}
            expMonth={expMonth}
            expYear={expYear}
            network={network}
            reveal={reveal}
            isStaff={isStaff}
          />
          {productCurrencies.length > 1 && (
            <div className="mt-3">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5">
                Billing currency
              </div>
              <div className="flex flex-wrap gap-1.5">
                {productCurrencies.map((c) => (
                  <button
                    key={c}
                    onClick={() => setBillingCurrency(c)}
                    className={`text-xs font-mono px-2.5 py-1 rounded-md border ${
                      c === billingCurrency
                        ? "bg-accent text-accent-foreground border-accent"
                        : "bg-card text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => setReveal((r) => !r)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border bg-card text-sm hover:border-accent/60"
            >
              {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {reveal ? "Hide card details" : "View card number & CVV"}
            </button>
            {reveal && (
              <button
                onClick={() => navigator.clipboard?.writeText(pan)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border bg-card text-sm hover:border-accent/60"
              >
                <Copy className="h-4 w-4" /> Copy PAN
              </button>
            )}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Card numbers and CVV are generated for preview only.
          </p>
        </div>

        <div className="lg:col-span-2 rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Active product</h2>
          <div className="flex gap-2 mb-5 flex-wrap">
            {bankProducts.map((p) => (
              <button
                key={p.id}
                onClick={() => setProductId(p.id)}
                className={`text-xs px-3 py-1.5 rounded-md border ${
                  p.id === product.id
                    ? "bg-accent text-accent-foreground border-accent"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {p.shortName}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Stat label="Credit ceiling" value={product.creditCeiling} />
            <Stat label="Min payment" value={product.minPayment} />
            <Stat label="Daily POS" value={product.posLimit} />
            <Stat label="Daily ATM" value={product.atmLimit} />
            <Stat label="E-commerce" value={product.ecomLimit} />
            <Stat label="Reward" value={product.reward} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Applicable interest</h2>
          <div className="space-y-3">
            <Row k="Outstanding balance" v={isStaff ? product.interestOutstanding.staff : product.interestOutstanding.customer} />
            <Row k="Cash (from txn date)" v={isStaff ? product.interestCash.staff : product.interestCash.customer} />
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Applicable SMS alerts</h2>
          <div className="space-y-3">
            <Row k="Local" v={isStaff ? product.smsLocal.staff : product.smsLocal.customer} />
            <Row k="International" v={isStaff ? product.smsIntl.staff : product.smsIntl.customer} />
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-border bg-card overflow-hidden">
        <div className="px-5 py-3 border-b border-border text-sm font-semibold">Applicable fees</div>
        <table className="w-full text-sm">
          <thead className="bg-secondary text-secondary-foreground">
            <tr>
              <th className="text-left px-4 py-2.5 font-medium text-xs uppercase tracking-wider">Fee</th>
              <th className="text-left px-4 py-2.5 font-medium text-xs uppercase tracking-wider w-40">Applies to you</th>
            </tr>
          </thead>
          <tbody>
            {product.fees.map((r) => (
              <tr key={r.label} className="border-t border-border">
                <td className="px-4 py-2 text-foreground">{r.label}</td>
                <td className="px-4 py-2 font-medium tabular-nums">{isStaff ? r.staff : r.customer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function CreditCardVisual({
  bankName,
  productName,
  currency,
  holderName,
  pan,
  cvv,
  expMonth,
  expYear,
  network,
  reveal,
  isStaff,
}: {
  bankName: string;
  productName: string;
  currency: string;
  holderName: string;
  pan: string;
  cvv: string;
  expMonth: string;
  expYear: string;
  network: "VISA" | "MASTERCARD";
  reveal: boolean;
  isStaff?: boolean;
}) {
  const gradient =
    network === "VISA"
      ? "from-[#0a1a3f] via-[#0f2a6a] to-[#1e3a8a]"
      : "from-[#1a1a1a] via-[#2a1a1a] to-[#4a1a1a]";

  return (
    <div className="relative aspect-[1.586/1] w-full rounded-2xl overflow-hidden shadow-xl">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient}`} />
      {/* Decorative shine */}
      <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-white/5 blur-3xl" />

      <div className="relative h-full w-full p-5 flex flex-col justify-between text-white">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-widest opacity-70">{bankName}</div>
            <div className="text-sm font-semibold mt-0.5">{productName}</div>
          </div>
          <div className="flex flex-col items-end gap-1 opacity-90">
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4 rotate-90" />
              <span className="text-[10px] uppercase tracking-widest font-mono">{currency}</span>
            </div>
            {isStaff && (
              <span className="text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded bg-emerald-400/20 border border-emerald-300/40">
                Staff
              </span>
            )}
          </div>
        </div>


        {/* Chip */}
        <div className="flex items-center gap-3">
          <div className="h-9 w-12 rounded-md bg-gradient-to-br from-yellow-200 to-yellow-500 relative overflow-hidden">
            <div className="absolute inset-1 grid grid-cols-3 grid-rows-3 gap-px">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="bg-yellow-700/40" />
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="font-mono text-xl tracking-[0.18em] tabular-nums">
            {reveal ? formatPan(pan) : maskPan(pan)}
          </div>
          <div className="mt-4 flex items-end justify-between gap-4">
            <div>
              <div className="text-[9px] uppercase tracking-widest opacity-60">Card holder</div>
              <div className="text-xs font-medium">{holderName}</div>
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-widest opacity-60">Expires</div>
              <div className="text-xs font-mono">{expMonth}/{expYear}</div>
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-widest opacity-60">CVV</div>
              <div className="text-xs font-mono">{reveal ? cvv : "•••"}</div>
            </div>
            <NetworkLogo network={network} />
          </div>
        </div>
      </div>
    </div>
  );
}

function NetworkLogo({ network }: { network: "VISA" | "MASTERCARD" }) {
  if (network === "VISA") {
    return (
      <div className="text-white font-bold italic text-2xl tracking-tight">
        VISA
      </div>
    );
  }
  return (
    <div className="relative h-7 w-12">
      <div className="absolute left-0 top-0 h-7 w-7 rounded-full bg-[#eb001b]" />
      <div className="absolute right-0 top-0 h-7 w-7 rounded-full bg-[#f79e1b] mix-blend-screen" />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border p-3">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="text-sm font-medium mt-1">{value}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-medium">{v}</span>
    </div>
  );
}
