import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { setActiveBank, useBanks, productsForBank } from "@/lib/store";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/banks/$bankId")({
  head: ({ params }) => ({
    meta: [
      { title: `Bank ${params.bankId} — CCMS` },
      { name: "description", content: "Bank detail and product assignment." },
    ],
  }),
  component: BankDetail,
});

function BankDetail() {
  const { bankId } = Route.useParams();
  const banks = useBanks();
  const bank = banks.find((b) => b.id === bankId);
  if (!bank) throw notFound();
  const bankProducts = productsForBank(bank);

  return (
    <>
      <PageHeader
        title={bank.name}
        description={`${bank.legalName || bank.name} · ${bank.country} · BIN ${bank.bin}`}
        action={
          <button
            onClick={() => setActiveBank(bank.id)}
            className="h-9 px-3 rounded-md bg-primary text-primary-foreground text-sm font-medium"
          >
            Set as active
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-4">Enabled card products</h2>
          {bankProducts.length === 0 && (
            <div className="text-sm text-muted-foreground">
              No products enabled — go to <Link to="/banks" className="text-accent">Banks</Link> to assign.
            </div>
          )}
          <div className="space-y-3">
            {bankProducts.map((p) => (
              <Link
                key={p.id}
                to="/products/$productId"
                params={{ productId: p.id }}
                onClick={() => setActiveBank(bank.id)}
                className="flex items-center justify-between p-4 rounded-md border border-border hover:border-accent/60 transition"
              >
                <div>
                  <div className="text-sm font-semibold">{p.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {p.type} · {p.currency} · {p.creditCeiling}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5 space-y-3 text-sm">
          <h2 className="text-sm font-semibold">Bank info</h2>
          <Row k="Contact" v={bank.contactEmail || "—"} />
          <Row k="Country" v={bank.country || "—"} />
          <Row k="BIN" v={bank.bin || "—"} />
          <Row k="Onboarded" v={new Date(bank.createdAt).toLocaleDateString()} />
        </div>
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-medium">{v}</span>
    </div>
  );
}
