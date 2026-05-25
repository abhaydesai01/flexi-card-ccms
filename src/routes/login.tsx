import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { login, useAuth } from "@/lib/store";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "CCMS Admin Login" },
      { name: "description", content: "Super admin login for the Card Management System." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("admin@ccms.io");
  const [password, setPassword] = useState("admin");

  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (ready && auth) navigate({ to: "/", replace: true });
  }, [ready, auth, navigate]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    login(email);
    navigate({ to: "/", replace: true });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-sidebar text-sidebar-foreground">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-md bg-sidebar-primary grid place-items-center text-sidebar-primary-foreground font-bold">M</div>
          <div>
            <div className="text-sm font-semibold">MSS CCMS</div>
            <div className="text-[11px] opacity-60">Card Management System</div>
          </div>
        </div>
        <div>
          <div className="text-3xl font-semibold leading-tight max-w-md">
            One console for every bank, every product, every cardholder.
          </div>
          <p className="text-sm opacity-70 mt-3 max-w-md">
            Onboard issuers, configure products, simulate interest and manage cardholder profiles
            from a single super-admin workspace.
          </p>
        </div>
        <div className="text-[11px] opacity-50">© {new Date().getFullYear()} MSS CCMS · Sandbox</div>
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-sm rounded-xl border border-border bg-card p-7 shadow-sm"
        >
          <div className="flex items-center gap-2 text-accent text-xs font-medium uppercase tracking-widest">
            <ShieldCheck className="h-4 w-4" /> Super Admin
          </div>
          <h1 className="mt-2 text-xl font-semibold tracking-tight">CCMS admin login</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Sign in to access the Card Management System.
          </p>

          <div className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                placeholder="you@bank.com"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-6 w-full h-10 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition"
          >
            Sign in
          </button>
          <p className="text-[11px] text-muted-foreground mt-3 text-center">
            Demo mode — any email and password will sign you in.
          </p>
        </form>
      </div>
    </div>
  );
}
