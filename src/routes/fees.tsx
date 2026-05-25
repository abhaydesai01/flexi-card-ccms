import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { getBankContext, productsForBank, useActiveBankId, useBanks } from "@/lib/store";

export const Route = createFileRoute("/fees")({
  head: () => ({
    meta: [
      { title: "Fee Matrix — Card Management System" },
      { name: "description", content: "Complete fee matrix per product and cardholder type." },
    ],
  }),
  component: FeesPage,
});

function FeesPage() {
  const banks = useBanks();
  const activeBankId = useActiveBankId();
  const activeBank = getBankContext(banks, activeBankId);
  const products = productsForBank(activeBank);
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  useEffect(() => {
    if (products.length && !products.some((p) => p.id === productId)) setProductId(products[0].id);
  }, [products, productId]);
  const product = products.find((p) => p.id === productId);
  const [rows, setRows] = useState(product?.fees ?? []);
  useEffect(() => setRows(product?.fees ?? []), [product]);

  const handleProduct = (id: string) => setProductId(id);

  const update = (i: number, key: "customer" | "staff", value: string) => {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)));
  };

  if (!product) {
    return (
      <>
        <PageHeader title="Fee Matrix" description={`No products enabled for ${activeBank.name}.`} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Fee Matrix"
        description={`${activeBank.name} — editable fee table per product and cardholder type.`}
        action={
          <div className="flex gap-2">
            {products.map((p) => (
              <button
                key={p.id}
                onClick={() => handleProduct(p.id)}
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
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">Fee Type</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider w-48">Customer</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider w-48">Staff</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.label} className="border-t border-border hover:bg-secondary/40">
                <td className="px-4 py-2.5 text-foreground">{r.label}</td>
                <td className="px-2 py-1">
                  <input
                    value={r.customer}
                    onChange={(e) => update(i, "customer", e.target.value)}
                    className="w-full bg-transparent px-2 py-1.5 rounded border border-transparent hover:border-input focus:border-accent focus:bg-background outline-none"
                  />
                </td>
                <td className="px-2 py-1">
                  <input
                    value={r.staff}
                    onChange={(e) => update(i, "staff", e.target.value)}
                    className="w-full bg-transparent px-2 py-1.5 rounded border border-transparent hover:border-input focus:border-accent focus:bg-background outline-none"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
