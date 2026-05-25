import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CreditCard,
  Receipt,
  Calculator,
  Coins,
  CalendarClock,
  UserRound,
  Building2,
  LogOut,
  ChevronsUpDown,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { ADMIN_CONTEXT, logout, useActiveBankId, useAuth, useBanks, setActiveBank, productsForBank, getBankContext } from "@/lib/store";
import { cn } from "@/lib/utils";

const navMain = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/banks", label: "Banks", icon: Building2 },
  { to: "/fees", label: "Fee Matrix", icon: Receipt },
  { to: "/annual-fees", label: "Annual Fees", icon: Coins },
  { to: "/interest-calculator", label: "Interest Calculator", icon: Calculator },
  { to: "/payment-plan", label: "Payment Plan", icon: CalendarClock },
  { to: "/cardholder", label: "Cardholder Profile", icon: UserRound },
] as const;

export function AppShell({ children }: { children?: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const auth = useAuth();
  const banks = useBanks();
  const activeBankId = useActiveBankId();
  const activeBank = getBankContext(banks, activeBankId);
  const enabledProducts = productsForBank(activeBank);

  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (ready && auth === null && pathname !== "/login") {
      navigate({ to: "/login", replace: true });
    }
  }, [ready, auth, pathname, navigate]);

  if (!ready) return <div className="min-h-screen bg-background" />;
  if (!auth) return null;

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
        <div className="px-5 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-sidebar-primary grid place-items-center text-sidebar-primary-foreground font-bold">M</div>
            <div>
              <div className="text-sm font-semibold tracking-tight">MSS CCMS</div>
              <div className="text-[11px] text-sidebar-foreground/60">Card Management Console</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            <div className="px-2 mb-2 text-[10px] uppercase tracking-widest text-sidebar-foreground/50">General</div>
            <ul className="space-y-0.5">
              {navMain.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                        active
                          ? "bg-sidebar-primary text-sidebar-primary-foreground"
                          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <div className="px-2 mb-2 text-[10px] uppercase tracking-widest text-sidebar-foreground/50">
              {activeBank.name} · Products
            </div>
            <ul className="space-y-0.5">
              {enabledProducts.length === 0 && (
                <li className="px-2.5 py-2 text-xs text-sidebar-foreground/50">
                  No products enabled
                </li>
              )}
              {enabledProducts.map((p) => {
                const to = `/products/${p.id}`;
                const active = pathname === to;
                return (
                  <li key={p.id}>
                    <Link
                      to="/products/$productId"
                      params={{ productId: p.id }}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                        active
                          ? "bg-sidebar-primary text-sidebar-primary-foreground"
                          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <CreditCard className="h-4 w-4" />
                      <span className="flex-1 truncate">{p.shortName}</span>
                      <span className="text-[10px] text-sidebar-foreground/50">{p.currency.split(" ")[0]}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
        <div className="px-4 py-3 border-t border-sidebar-border text-[11px] text-sidebar-foreground/50">
          Copyright MSS · Confidential Information
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 border-b border-border bg-card px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="text-sm text-muted-foreground hidden sm:block">Card Management System</div>
            <div className="relative">
              <select
                value={activeBank.id}
                onChange={(e) => setActiveBank(e.target.value)}
                className="appearance-none h-9 pl-3 pr-8 rounded-md border border-input bg-background text-sm font-medium outline-none focus:border-accent"
              >
                <option value={ADMIN_CONTEXT.id}>{ADMIN_CONTEXT.name}</option>
                {banks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <ChevronsUpDown className="h-3.5 w-3.5 absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            </div>
            <Link
              to="/banks"
              className="hidden md:inline-flex text-xs px-2.5 py-1 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-accent/60"
            >
              Manage banks
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-xs px-2 py-1 rounded bg-secondary text-secondary-foreground">Sandbox</div>
            <div className="text-right hidden sm:block">
              <div className="text-xs font-medium leading-tight">{auth.name}</div>
              <div className="text-[10px] text-muted-foreground leading-tight">{auth.email}</div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate({ to: "/login" });
              }}
              className="h-8 w-8 grid place-items-center rounded-md border border-border text-muted-foreground hover:text-foreground"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8 overflow-x-hidden">{children ?? <Outlet />}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description && <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{description}</p>}
      </div>
      {action}
    </div>
  );
}
