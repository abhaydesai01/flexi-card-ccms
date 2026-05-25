export type CardholderType = "Customer" | "Staff";

export interface FeeRow {
  label: string;
  customer: string;
  staff: string;
}

export interface Product {
  id: string;
  name: string;
  shortName: string;
  type: "Credit/Charge" | "Installment";
  currency: string;
  supportedCurrencies: string[];
  segment: string;
  tagline: string;
  differentiators: string[];
  creditCeiling: string;
  minPayment: string;
  cutOff: string;
  dueDate: string;
  posLimit: string;
  atmLimit: string;
  ecomLimit: string;
  interestOutstanding: { customer: string; staff: string };
  interestCash: { customer: string; staff: string };
  reward: string;
  smsLocal: { customer: string; staff: string };
  smsIntl: { customer: string; staff: string };
  highlights: string[];
  fees: FeeRow[];
}

const baseFees = (overrides: Partial<Record<string, FeeRow>> = {}): FeeRow[] => {
  const rows: FeeRow[] = [
    { label: "ATM Withdrawal — Bank", customer: "Free", staff: "Free" },
    { label: "ATM Withdrawal — National", customer: "$1.50", staff: "$0.50" },
    { label: "ATM Withdrawal — International", customer: "$5.00", staff: "$2.50" },
    { label: "Balance Inquiry", customer: "$0.25", staff: "Free" },
    { label: "Cash Advance — Bank counter", customer: "1.5%", staff: "0.75%" },
    { label: "Cash Advance — Other counter", customer: "3.0%", staff: "1.5%" },
    { label: "Card Replacement — Damaged", customer: "$5", staff: "Free" },
    { label: "Card Replacement — Fraud", customer: "Free", staff: "Free" },
    { label: "Card Replacement — Lost", customer: "$10", staff: "$5" },
    { label: "Card Replacement — Other", customer: "$10", staff: "$5" },
    { label: "PIN Replacement", customer: "$3", staff: "Free" },
    { label: "Cancellation", customer: "Free", staff: "Free" },
    { label: "Statement Request", customer: "$2", staff: "Free" },
    { label: "Chargeback", customer: "$15", staff: "$10" },
    { label: "Late Payment", customer: "$25", staff: "$10" },
    { label: "Returned Check", customer: "$15", staff: "$10" },
    { label: "Physical Statement", customer: "$1/mo", staff: "Free" },
    { label: "E-Statement", customer: "Free", staff: "Free" },
    { label: "Management Fee", customer: "$2/mo", staff: "$1/mo" },
    { label: "Over Limit", customer: "$25", staff: "$10" },
    { label: "Unpaid Fee", customer: "$15", staff: "$5" },
    { label: "Cross Border", customer: "1.0%", staff: "0.5%" },
    { label: "Forex Markup", customer: "2.75%", staff: "1.75%" },
    { label: "International E-Commerce", customer: "2.0%", staff: "1.0%" },
    { label: "Credit Voucher", customer: "$3", staff: "Free" },
  ];
  return rows.map((r) => overrides[r.label] ?? r);
};

export const products: Product[] = [
  {
    id: "product-a",
    name: "Premier Credit USD",
    shortName: "Product A",
    type: "Credit/Charge",
    currency: "USD",
    supportedCurrencies: ["USD"],
    segment: "Affluent · Single-currency",
    tagline: "Premium USD charge card with monthly settlement and points rewards.",
    differentiators: [
      "Pay-in-full charge card — no revolving balance",
      "USD only, ideal for cross-border earners",
      "1.5x points on every USD 10 — highest reward velocity",
    ],
    creditCeiling: "USD 5,000 / month",
    minPayment: "5% default (10%–100% selectable)",
    cutOff: "25th of each month",
    dueDate: "10th of following month",
    posLimit: "Full available balance",
    atmLimit: "USD 1,000 / day",
    ecomLimit: "Full available balance",
    interestOutstanding: { customer: "2.25%", staff: "1.5%" },
    interestCash: { customer: "2.75%", staff: "2.5%" },
    reward: "1.5 points per USD 10 spent (POS & e-commerce)",
    smsLocal: { customer: "$2 / card / month", staff: "$2 / card / month" },
    smsIntl: { customer: "$2 / card / month", staff: "$2 / card / month" },
    highlights: ["Charge card", "USD only", "Points reward"],
    fees: baseFees(),
  },
  {
    id: "product-b",
    name: "FlexPay Installment",
    shortName: "Product B",
    type: "Installment",
    currency: "Multi-Currency",
    supportedCurrencies: ["USD", "EUR", "GBP", "AED", "SAR"],
    segment: "Mass affluent · Cross-border spenders",
    tagline: "Multi-currency installment card — split any purchase into 3/6/9/12 EMIs.",
    differentiators: [
      "Bill in USD, EUR, GBP, AED or SAR — no FX markup on same-currency txns",
      "Convert any purchase ≥ USD 100 into installments at POS",
      "1% flat cashback credited monthly — no points expiry",
    ],
    creditCeiling: "USD 10,000 / month",
    minPayment: "10% (fixed)",
    cutOff: "End of Month",
    dueDate: "5th of following month",
    posLimit: "Full available balance",
    atmLimit: "50% of available balance",
    ecomLimit: "75% of available balance",
    interestOutstanding: { customer: "2.25%", staff: "1.5%" },
    interestCash: { customer: "2.75%", staff: "2.5%" },
    reward: "1% Cashback on POS & e-commerce",
    smsLocal: { customer: "$2 / card / month", staff: "Free" },
    smsIntl: { customer: "$3 / card / month", staff: "$2 / account / month" },
    highlights: ["Installment", "Multi-currency", "Cashback"],
    fees: baseFees(),
  },
  {
    id: "product-c",
    name: "Sphinx Credit EGP",
    shortName: "Product C",
    type: "Credit/Charge",
    currency: "EGP (USD configurable)",
    supportedCurrencies: ["EGP", "USD"],
    segment: "Local market · Egypt retail",
    tagline: "EGP-first credit card with per-component interest and flexible payment plans.",
    differentiators: [
      "Per-component interest (Cash / Purchase / Fees) — bank sets each rate",
      "Provisional interest with grace cycle + payment plan eligibility",
      "APR-based pricing (36% C / 28% S) instead of monthly %",
    ],
    creditCeiling: "EGP 100,000 / month",
    minPayment: "Per-component, 5% default (10%–100%)",
    cutOff: "End of Month (configurable)",
    dueDate: "27th of following month (configurable)",
    posLimit: "Full balance, unlimited count",
    atmLimit: "EGP 15,000 / day, max 5 txns",
    ecomLimit: "Full available balance",
    interestOutstanding: { customer: "36% APR", staff: "28% APR" },
    interestCash: { customer: "36% APR", staff: "28% APR" },
    reward: "1.5 points per USD 10 spent (POS & e-commerce)",
    smsLocal: { customer: "$2 / card / month", staff: "Free" },
    smsIntl: { customer: "$3 / card / month", staff: "$2 / account / month" },
    highlights: ["Per-component interest", "Payment Plan eligible", "Customized Provisional Interest"],
    fees: baseFees({
      "Card Replacement — Damaged": { label: "Card Replacement — Damaged", customer: "Free (1st), then fee", staff: "Free" },
      "Card Replacement — Fraud": { label: "Card Replacement — Fraud", customer: "Free (1st), then fee", staff: "Free" },
      "Card Replacement — Lost": { label: "Card Replacement — Lost", customer: "$3", staff: "$3" },
      "Card Replacement — Other": { label: "Card Replacement — Other", customer: "$4", staff: "$4" },
    }),
  },
];

export const annualFeeTiers = [
  "Market Price",
  "Discounted",
  "Free 1st Year then Market",
  "Free 1st Year then Discounted",
  "Free for Life",
  "Per Usage / Passing Year",
  "Staff",
  "Priority Pass",
  "Priority Pass Staff",
  "Additional Insurance",
];

export const annualFeeMatrix: Record<string, { basic: string; supp: string }[]> = {
  "product-a": [
    { basic: "$120", supp: "$60" },
    { basic: "$90", supp: "$45" },
    { basic: "Free / $120", supp: "Free / $60" },
    { basic: "Free / $90", supp: "Free / $45" },
    { basic: "Free", supp: "Free" },
    { basic: "$10 / mo", supp: "$5 / mo" },
    { basic: "$30", supp: "$15" },
    { basic: "$400", supp: "$200" },
    { basic: "$150", supp: "$75" },
    { basic: "$25 / yr", supp: "$12 / yr" },
  ],
  "product-b": [
    { basic: "$150", supp: "$75" },
    { basic: "$110", supp: "$55" },
    { basic: "Free / $150", supp: "Free / $75" },
    { basic: "Free / $110", supp: "Free / $55" },
    { basic: "Free", supp: "Free" },
    { basic: "$12 / mo", supp: "$6 / mo" },
    { basic: "$35", supp: "$18" },
    { basic: "$450", supp: "$225" },
    { basic: "$175", supp: "$90" },
    { basic: "$30 / yr", supp: "$15 / yr" },
  ],
  "product-c": [
    { basic: "EGP 2,500", supp: "EGP 1,250" },
    { basic: "EGP 1,800", supp: "EGP 900" },
    { basic: "Free / EGP 2,500", supp: "Free / EGP 1,250" },
    { basic: "Free / EGP 1,800", supp: "Free / EGP 900" },
    { basic: "Free", supp: "Free" },
    { basic: "EGP 200 / mo", supp: "EGP 100 / mo" },
    { basic: "EGP 600", supp: "EGP 300" },
    { basic: "EGP 8,000", supp: "EGP 4,000" },
    { basic: "EGP 3,200", supp: "EGP 1,600" },
    { basic: "EGP 500 / yr", supp: "EGP 250 / yr" },
  ],
};

export const getProduct = (id: string) => products.find((p) => p.id === id);
