import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { annualFeeMatrix, annualFeeTiers } from "@/lib/products";
import { getBankContext, productsForBank, useActiveBankId, useBanks } from "@/lib/store";

export const Route = createFileRoute("/annual-fees")({
  head: () => ({
    meta: [
      { title: "Annual Fees — Card Management System" },
      { name: "description", content: "Configure all 10 annual fee tiers for Basic and Supplementary cards." },
    ],
  }),
  component: AnnualFeesPage,
});

function AnnualFeesPage() {
  const banks = useBanks();
  const activeBankId = useActiveBankId();
  const activeBank = getBankContext(banks, activeBankId);
  const products = productsForBank(activeBank);
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  useEffect(() => {
    if (products.length && !products.some((p) => p.id === productId)) setProductId(products[0].id);
  }, [products, productId]);
  const rows = annualFeeMatrix[productId];

  if (!rows) {
    return (
      <>
        <PageHeader title="Annual Fee Setup" description={`No products enabled for ${activeBank.name}.`} />
      </>
    );
  }


  return (
    <>
      <PageHeader
        title="Annual Fee Setup"
        description="10 pricing tiers for Basic and Supplementary cards, per product."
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

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-secondary-foreground">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">Pricing Tier</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider w-56">Basic Card</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider w-56">Supplementary Card</th>
            </tr>
          </thead>
          <tbody>
            {annualFeeTiers.map((tier, i) => (
              <tr key={tier} className="border-t border-border hover:bg-secondary/40">
                <td className="px-4 py-2.5 text-foreground">
                  <span className="inline-flex items-center gap-2">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/10 text-accent">{String(i + 1).padStart(2, "0")}</span>
                    {tier}
                  </span>
                </td>
                <td className="px-2 py-1">
                  <EditCell value={rows[i].basic} />
                </td>
                <td className="px-2 py-1">
                  <EditCell value={rows[i].supp} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function EditCell({ value }: { value: string }) {
  const [v, setV] = useState(value);
  return (
    <input
      value={v}
      onChange={(e) => setV(e.target.value)}
      className="w-full bg-transparent px-2 py-1.5 rounded border border-transparent hover:border-input focus:border-accent focus:bg-background outline-none"
    />
  );
}
