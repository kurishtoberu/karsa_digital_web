import { daysAgoAt } from "@/demos/time";

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  cost: number; // rupiah
  price: number; // rupiah
  stock: number;
  min: number;
  supplierId: string | null;
};

export type MovementType = "in" | "out" | "adjust";

export type Movement = {
  id: string;
  productId: string;
  productName: string; // kept so history survives product deletion
  type: MovementType;
  qty: number; // signed change applied to stock
  stockAfter: number;
  note: string;
  at: string; // ISO UTC
};

export type Supplier = { id: string; name: string; contact: string; phone: string; city: string };

export type InventoryState = { products: Product[]; movements: Movement[]; suppliers: Supplier[] };

export type InventoryAction =
  | { type: "product/save"; product: Product }
  | { type: "product/delete"; id: string }
  | { type: "product/restore"; product: Product; index: number }
  | { type: "stock/move"; id: string; productId: string; kind: MovementType; qty: number; note: string; at: string }
  | { type: "supplier/save"; supplier: Supplier };

export const STORAGE_KEY = "karsa-demo:inventory:v1";

export const categories = ["Minuman", "Bahan Baku", "Makanan Ringan", "Kemasan", "Kebersihan"];
export const units = ["pcs", "pak", "kg", "liter", "dus", "botol"];

export const movementLabel: Record<MovementType, string> = { in: "Masuk", out: "Keluar", adjust: "Penyesuaian" };

export function stockStatus(p: Product): "habis" | "rendah" | "aman" {
  if (p.stock <= 0) return "habis";
  if (p.stock <= p.min) return "rendah";
  return "aman";
}

export function inventoryReducer(s: InventoryState, a: InventoryAction): InventoryState {
  switch (a.type) {
    case "product/save": {
      const exists = s.products.some((p) => p.id === a.product.id);
      return {
        ...s,
        products: exists ? s.products.map((p) => (p.id === a.product.id ? a.product : p)) : [a.product, ...s.products],
      };
    }
    case "product/delete":
      return { ...s, products: s.products.filter((p) => p.id !== a.id) };
    case "product/restore":
      if (s.products.some((p) => p.id === a.product.id)) return s; // the demo was reset meanwhile
      return { ...s, products: [...s.products.slice(0, a.index), a.product, ...s.products.slice(a.index)] };
    case "stock/move": {
      const p = s.products.find((x) => x.id === a.productId);
      if (!p || a.qty === 0) return s;
      const delta = a.kind === "in" ? Math.abs(a.qty) : a.kind === "out" ? -Math.abs(a.qty) : a.qty;
      const next = p.stock + delta;
      if (next < 0) return s; // guard: never negative stock
      const movement: Movement = {
        id: a.id,
        productId: p.id,
        productName: p.name,
        type: a.kind,
        qty: delta,
        stockAfter: next,
        note: a.note,
        at: a.at,
      };
      return {
        ...s,
        products: s.products.map((x) => (x.id === p.id ? { ...x, stock: next } : x)),
        movements: [movement, ...s.movements],
      };
    }
    case "supplier/save": {
      const exists = s.suppliers.some((x) => x.id === a.supplier.id);
      return {
        ...s,
        suppliers: exists ? s.suppliers.map((x) => (x.id === a.supplier.id ? a.supplier : x)) : [...s.suppliers, a.supplier],
      };
    }
  }
}

// ---------- seed: PT Maju Bersama (fiktif), relative to today ----------

const seedSuppliers: Supplier[] = [
  { id: "sup-1", name: "CV Sumber Kopi Priangan", contact: "Ibu Ratna", phone: "+62 812 0000 1101", city: "Bandung" },
  { id: "sup-2", name: "UD Tani Makmur", contact: "Pak Darto", phone: "+62 813 0000 2202", city: "Garut" },
  { id: "sup-3", name: "PT Kemas Rapi Sejahtera", contact: "Mbak Sinta", phone: "+62 811 0000 3303", city: "Bekasi" },
  { id: "sup-4", name: "Toko Grosir Berkah", contact: "Koh Hendra", phone: "+62 857 0000 4404", city: "Bandung" },
];

type SeedProduct = Omit<Product, "stock"> & { start: number };

const seedProducts: SeedProduct[] = [
  { id: "p-01", sku: "MBR-001", name: "Biji Kopi Arabika 1kg", category: "Bahan Baku", unit: "kg", cost: 185000, price: 240000, start: 34, min: 10, supplierId: "sup-1" },
  { id: "p-02", sku: "MBR-002", name: "Biji Kopi Robusta 1kg", category: "Bahan Baku", unit: "kg", cost: 120000, price: 160000, start: 22, min: 8, supplierId: "sup-1" },
  { id: "p-03", sku: "MBR-003", name: "Gula Aren Cair 1L", category: "Bahan Baku", unit: "botol", cost: 38000, price: 52000, start: 18, min: 12, supplierId: "sup-2" },
  { id: "p-04", sku: "MBR-004", name: "Susu UHT Full Cream 1L", category: "Bahan Baku", unit: "liter", cost: 17500, price: 21000, start: 60, min: 36, supplierId: "sup-4" },
  { id: "p-05", sku: "MBR-005", name: "Teh Melati Curah 500g", category: "Bahan Baku", unit: "pak", cost: 42000, price: 58000, start: 12, min: 5, supplierId: "sup-2" },
  { id: "p-06", sku: "MBR-006", name: "Kopi Susu Botol 250ml", category: "Minuman", unit: "botol", cost: 9000, price: 18000, start: 96, min: 40, supplierId: null },
  { id: "p-07", sku: "MBR-007", name: "Air Mineral 600ml", category: "Minuman", unit: "dus", cost: 42000, price: 55000, start: 15, min: 6, supplierId: "sup-4" },
  { id: "p-08", sku: "MBR-008", name: "Keripik Singkong Pedas 100g", category: "Makanan Ringan", unit: "pcs", cost: 6500, price: 12000, start: 70, min: 30, supplierId: "sup-4" },
  { id: "p-09", sku: "MBR-009", name: "Kue Kering Nastar Toples", category: "Makanan Ringan", unit: "pcs", cost: 45000, price: 75000, start: 9, min: 10, supplierId: null },
  { id: "p-10", sku: "MBR-010", name: "Cup Plastik 16oz (50 pcs)", category: "Kemasan", unit: "pak", cost: 27000, price: 35000, start: 40, min: 20, supplierId: "sup-3" },
  { id: "p-11", sku: "MBR-011", name: "Sedotan Kertas (100 pcs)", category: "Kemasan", unit: "pak", cost: 22000, price: 30000, start: 8, min: 10, supplierId: "sup-3" },
  { id: "p-12", sku: "MBR-012", name: "Paper Bag Kecil (50 pcs)", category: "Kemasan", unit: "pak", cost: 48000, price: 62000, start: 14, min: 6, supplierId: "sup-3" },
  { id: "p-13", sku: "MBR-013", name: "Sabun Cuci Piring 5L", category: "Kebersihan", unit: "botol", cost: 55000, price: 70000, start: 4, min: 3, supplierId: "sup-4" },
  { id: "p-14", sku: "MBR-014", name: "Tisu Makan (1 dus)", category: "Kebersihan", unit: "dus", cost: 96000, price: 120000, start: 3, min: 4, supplierId: "sup-4" },
];

// [daysAgo, hour, productId, kind, qty, note]
const seedMoves: [number, number, string, MovementType, number, string][] = [
  [13, 9, "p-01", "in", 20, "PO-1101 dari Sumber Kopi"],
  [13, 15, "p-06", "out", 24, "Kirim ke outlet Dago"],
  [12, 10, "p-04", "in", 48, "Belanja mingguan"],
  [11, 14, "p-08", "out", 20, "Kirim ke outlet Buah Batu"],
  [10, 9, "p-10", "in", 20, "PO-1102 dari Kemas Rapi"],
  [9, 16, "p-04", "out", 30, "Pemakaian bar"],
  [8, 11, "p-03", "out", 6, "Pemakaian bar"],
  [7, 10, "p-06", "in", 60, "Produksi batch #42"],
  [6, 13, "p-06", "out", 36, "Kirim ke outlet Dago"],
  [6, 15, "p-09", "out", 5, "Pesanan hampers"],
  [5, 9, "p-02", "out", 4, "Pemakaian bar"],
  [5, 10, "p-07", "in", 6, "Belanja mingguan"],
  [4, 14, "p-11", "out", 6, "Pemakaian bar"],
  [4, 16, "p-14", "adjust", -1, "Stock opname: 1 dus rusak"],
  [3, 9, "p-01", "out", 8, "Roasting untuk outlet"],
  [3, 11, "p-08", "out", 18, "Kirim ke outlet Dago"],
  [2, 10, "p-04", "out", 24, "Pemakaian bar"],
  [2, 15, "p-05", "in", 4, "Belanja mingguan"],
  [1, 9, "p-03", "in", 6, "Belanja mingguan"],
  [1, 13, "p-06", "out", 30, "Kirim ke outlet Buah Batu"],
  [1, 16, "p-12", "out", 4, "Pemakaian kasir"],
  [0, 8, "p-10", "out", 12, "Pemakaian bar"],
  [0, 9, "p-01", "out", 6, "Roasting untuk outlet"],
];

export function seedInventory(): InventoryState {
  const products: Product[] = seedProducts.map(({ start, ...p }) => ({ ...p, stock: start }));
  const byId = new Map(products.map((p) => [p.id, p]));
  const movements: Movement[] = [];
  seedMoves.forEach(([d, h, pid, kind, qty, note], i) => {
    const p = byId.get(pid)!;
    const delta = kind === "in" ? qty : kind === "out" ? -qty : qty;
    p.stock += delta;
    movements.push({
      id: `m-${i + 1}`,
      productId: pid,
      productName: p.name,
      type: kind,
      qty: delta,
      stockAfter: p.stock,
      note,
      at: daysAgoAt(d, h, (i * 7) % 60),
    });
  });
  movements.sort((a, b) => b.at.localeCompare(a.at));
  return { products, movements, suppliers: seedSuppliers.map((s) => ({ ...s })) };
}
