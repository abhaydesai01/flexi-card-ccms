import { useSyncExternalStore } from "react";
import { products as allProducts, type Product } from "./products";

export const ADMIN_CONTEXT_ID = "admin";

// ============== generic localStorage store ==============
type Listener = () => void;
const listeners = new Set<Listener>();
const cache = new Map<string, unknown>();
const EMPTY_BANKS: Bank[] = [];
const EMPTY_PRODUCTS: Product[] = [];
const productCache = new Map<string, Product[]>();
let banksSnapshot: Bank[] = EMPTY_BANKS;
let authSnapshot: AuthState | null = null;
let activeBankSnapshot: string | null = ADMIN_CONTEXT_ID;
const emit = () => {
  cache.clear(); // invalidate cached snapshots on any write
  authSnapshot = read<AuthState | null>(AUTH_KEY, null);
  banksSnapshot = read<Bank[]>(BANKS_KEY, EMPTY_BANKS);
  activeBankSnapshot = read<string | null>(ACTIVE_BANK_KEY, ADMIN_CONTEXT_ID) ?? ADMIN_CONTEXT_ID;
  listeners.forEach((l) => l());
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  if (cache.has(key)) return cache.get(key) as T;
  try {
    const raw = localStorage.getItem(key);
    const value = raw ? (JSON.parse(raw) as T) : fallback;
    cache.set(key, value);
    return value;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  const next = JSON.stringify(value);
  if (localStorage.getItem(key) === next) return;
  localStorage.setItem(key, next);
  emit();
}
function subscribe(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}


// ============== auth ==============
export interface AuthState {
  email: string;
  name: string;
}
const AUTH_KEY = "ccms_auth";

export function useAuth() {
  return useSyncExternalStore(
    subscribe,
    () => read<AuthState | null>(AUTH_KEY, null),
    () => authSnapshot,
  );
}
export const login = (email: string) => {
  const name = email.split("@")[0]?.replace(/[._-]/g, " ") || "Admin";
  write<AuthState>(AUTH_KEY, { email, name });
};
export const logout = () => {
  if (typeof window !== "undefined") localStorage.removeItem(AUTH_KEY);
  emit();
};

// ============== banks ==============
export interface Bank {
  id: string;
  name: string;
  legalName: string;
  country: string;
  contactEmail: string;
  bin: string;
  enabledProductIds: string[];
  feeOverrides: Record<string, { customer?: string; staff?: string }[]>; // by productId, sparse
  createdAt: string;
}
export const ADMIN_CONTEXT: Bank = {
  id: ADMIN_CONTEXT_ID,
  name: "Admin · All Products",
  legalName: "MSS Super Admin Workspace",
  country: "Global",
  contactEmail: "admin@ccms.io",
  bin: "453210",
  enabledProductIds: allProducts.map((p) => p.id),
  feeOverrides: {},
  createdAt: "2026-01-01T00:00:00.000Z",
};
const BANKS_KEY = "ccms_banks_v2";
const ACTIVE_BANK_KEY = "ccms_active_bank_v2";

const seedBanks = (): Bank[] => [
  {
    id: "bank-mss",
    name: "MSS National Bank",
    legalName: "MSS National Bank LLC",
    country: "Egypt",
    contactEmail: "admin@mssbank.com",
    bin: "453210",
    enabledProductIds: ["product-a", "product-c"],
    feeOverrides: {},
    createdAt: new Date().toISOString(),
  },
  {
    id: "bank-aurora",
    name: "Aurora FinTech",
    legalName: "Aurora Financial Services Ltd.",
    country: "United Arab Emirates",
    contactEmail: "ops@aurorafin.ae",
    bin: "498712",
    enabledProductIds: ["product-b"],
    feeOverrides: {},
    createdAt: new Date().toISOString(),
  },
];

function ensureBanksSeeded() {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(BANKS_KEY) === null) {
    localStorage.setItem(BANKS_KEY, JSON.stringify(seedBanks()));
  }
  if (localStorage.getItem(ACTIVE_BANK_KEY) === null) {
    localStorage.setItem(ACTIVE_BANK_KEY, JSON.stringify(ADMIN_CONTEXT_ID));
  }
  activeBankSnapshot = read<string | null>(ACTIVE_BANK_KEY, ADMIN_CONTEXT_ID) ?? ADMIN_CONTEXT_ID;
}
if (typeof window !== "undefined") ensureBanksSeeded();
if (typeof window !== "undefined") {
  authSnapshot = read<AuthState | null>(AUTH_KEY, null);
  banksSnapshot = read<Bank[]>(BANKS_KEY, EMPTY_BANKS);
  activeBankSnapshot = read<string | null>(ACTIVE_BANK_KEY, ADMIN_CONTEXT_ID) ?? ADMIN_CONTEXT_ID;
}

export function useBanks(): Bank[] {
  return useSyncExternalStore(
    subscribe,
    () => read<Bank[]>(BANKS_KEY, EMPTY_BANKS),
    () => banksSnapshot,
  );
}

export function useActiveBankId(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => read<string | null>(ACTIVE_BANK_KEY, ADMIN_CONTEXT_ID),
    () => activeBankSnapshot,
  );
}
export const setActiveBank = (id: string | null) => write(ACTIVE_BANK_KEY, id ?? ADMIN_CONTEXT_ID);

export function getBankContext(banks: Bank[], activeBankId: string | null): Bank {
  if (!activeBankId || activeBankId === ADMIN_CONTEXT_ID) return ADMIN_CONTEXT;
  return banks.find((b) => b.id === activeBankId) ?? ADMIN_CONTEXT;
}

export const addBank = (b: Omit<Bank, "id" | "createdAt" | "feeOverrides">) => {
  const banks = read<Bank[]>(BANKS_KEY, []);
  const bank: Bank = {
    ...b,
    id: `bank-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
    feeOverrides: {},
  };
  write(BANKS_KEY, [...banks, bank]);
  return bank;
};
export const updateBank = (id: string, patch: Partial<Bank>) => {
  const banks = read<Bank[]>(BANKS_KEY, []);
  write(
    BANKS_KEY,
    banks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
  );
};
export const deleteBank = (id: string) => {
  const banks = read<Bank[]>(BANKS_KEY, []);
  write(BANKS_KEY, banks.filter((b) => b.id !== id));
  if (read<string | null>(ACTIVE_BANK_KEY, null) === id) setActiveBank(null);
};

export function productsForBank(bank: Bank | null | undefined): Product[] {
  if (!bank) return EMPTY_PRODUCTS;
  if (bank.id === ADMIN_CONTEXT_ID) return allProducts;
  const key = bank.enabledProductIds.join("|");
  const cached = productCache.get(key);
  if (cached) return cached;
  const filtered = allProducts.filter((p) => bank.enabledProductIds.includes(p.id));
  productCache.set(key, filtered);
  return filtered;
}
