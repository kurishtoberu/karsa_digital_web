"use client";

import { useState } from "react";
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, Boxes, Pencil, PackageSearch, Scale, Search, Trash2, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { formatIdr } from "@/content/apps";
import { dayKey, dayLabel, formatDateTime, lastDays } from "@/demos/time";
import { categories, movementLabel, stockStatus, type InventoryState, type Movement, type MovementType, type Product } from "./model";
import { cn } from "@/lib/cn";

const nf = new Intl.NumberFormat("id-ID");

export function StatusBadge({ p }: { p: Product }) {
  const s = stockStatus(p);
  if (s === "habis") return <Badge tone="danger">Habis</Badge>;
  if (s === "rendah") return <Badge tone="warning">Rendah</Badge>;
  return <Badge tone="success">Aman</Badge>;
}

function MoveBadge({ type }: { type: MovementType }) {
  return <Badge tone={type === "in" ? "success" : type === "out" ? "accent" : "warning"}>{movementLabel[type]}</Badge>;
}

function Qty({ m }: { m: Movement }) {
  return (
    <span className={cn("font-semibold", m.qty > 0 ? "text-success" : "text-fg")}>
      {m.qty > 0 ? "+" : ""}
      {nf.format(m.qty)}
    </span>
  );
}

// ---------------- Dashboard ----------------

export function DashboardView({
  state,
  onStockIn,
  goTo,
}: {
  state: InventoryState;
  onStockIn: (p: Product) => void;
  goTo: (v: string) => void;
}) {
  const { products, movements } = state;
  const value = products.reduce((sum, p) => sum + p.stock * p.cost, 0);
  const low = products.filter((p) => stockStatus(p) !== "aman").sort((a, b) => a.stock / Math.max(a.min, 1) - b.stock / Math.max(b.min, 1));
  const days = lastDays(7);
  const keys = days.map((d) => dayKey(d));
  const buckets = keys.map((k) => {
    const ms = movements.filter((m) => dayKey(m.at) === k);
    return {
      in: ms.filter((m) => m.qty > 0).reduce((s, m) => s + m.qty, 0),
      out: ms.filter((m) => m.qty < 0).reduce((s, m) => s - m.qty, 0),
    };
  });
  const max = Math.max(1, ...buckets.flatMap((b) => [b.in, b.out]));
  const outWeek = buckets.reduce((s, b) => s + b.out, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Jumlah produk" value={nf.format(products.length)} icon={Boxes} />
        <StatCard label="Nilai persediaan (harga beli)" value={formatIdr(value)} icon={Wallet} />
        <StatCard label="Perlu dibeli ulang" value={nf.format(low.length)} icon={AlertTriangle} />
        <StatCard label="Unit keluar 7 hari" value={nf.format(outWeek)} icon={ArrowUpFromLine} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold">Pergerakan 7 hari terakhir</h2>
            <div className="flex gap-4 text-xs text-fg-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-success" aria-hidden /> Masuk
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-app-inventory" aria-hidden /> Keluar
              </span>
            </div>
          </div>
          <div
            className="mt-6 grid h-48 grid-cols-7 items-end gap-2"
            role="img"
            aria-label={`Grafik unit masuk dan keluar per hari. Total keluar ${outWeek} unit.`}
          >
            {buckets.map((b, i) => (
              <div key={keys[i]} className="flex h-full flex-col items-center justify-end gap-1">
                <div className="flex h-full w-full items-end justify-center gap-1">
                  <div
                    className="w-3 rounded-t-sm bg-success sm:w-4"
                    style={{ height: `${(b.in / max) * 100}%` }}
                    title={`Masuk ${b.in}`}
                  />
                  <div
                    className="w-3 rounded-t-sm bg-app-inventory sm:w-4"
                    style={{ height: `${(b.out / max) * 100}%` }}
                    title={`Keluar ${b.out}`}
                  />
                </div>
                <span className="text-xs text-fg-muted">{dayLabel(days[i])}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Stok perlu perhatian</h2>
            <button type="button" className="text-sm font-semibold text-accent hover:underline max-lg:min-h-11" onClick={() => goTo("produk")}>
              Lihat semua
            </button>
          </div>
          {low.length === 0 ? (
            <p className="mt-6 text-sm text-fg-muted">Semua stok di atas batas minimum.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {low.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    <p className="text-xs text-fg-muted">
                      {p.stock} / min {p.min} {p.unit} · <StatusBadge p={p} />
                    </p>
                  </div>
                  <Button size="sm" variant="secondary" className="max-lg:h-11" onClick={() => onStockIn(p)}>
                    <ArrowDownToLine className="size-4" aria-hidden /> Masuk
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Aktivitas terbaru</h2>
          <button type="button" className="text-sm font-semibold text-accent hover:underline max-lg:min-h-11" onClick={() => goTo("pergerakan")}>
            Riwayat lengkap
          </button>
        </div>
        <ul className="mt-3 divide-y divide-border">
          {movements.slice(0, 5).map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <MoveBadge type={m.type} />
                <span className="truncate font-semibold">{m.productName}</span>
              </span>
              <span className="flex items-center gap-3 text-fg-muted">
                <Qty m={m} />
                <span className="text-xs">{formatDateTime(m.at)}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

// ---------------- Products ----------------

export function ProductsView({
  state,
  onEdit,
  onDelete,
  onMove,
  onAdd,
}: {
  state: InventoryState;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
  onMove: (p: Product, kind: MovementType) => void;
  onAdd: () => void;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const supplierName = new Map(state.suppliers.map((s) => [s.id, s.name]));

  const query = q.trim().toLowerCase();
  const rows = state.products.filter(
    (p) =>
      (!query || p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query)) &&
      (!cat || p.category === cat) &&
      (!lowOnly || stockStatus(p) !== "aman"),
  );
  const filtering = Boolean(query || cat || lowOnly);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative block md:w-72">
          <span className="sr-only">Cari produk</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama atau SKU…"
            className="h-10 w-full rounded-md border border-border-input bg-bg pl-9 pr-3 text-sm focus:border-accent focus:outline-2 focus:outline-accent/40"
          />
        </label>
        <label className="sr-only" htmlFor="filter-cat">
          Kategori
        </label>
        <select
          id="filter-cat"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="h-10 rounded-md border border-border-input bg-bg px-3 text-sm focus:border-accent focus:outline-2 focus:outline-accent/40"
        >
          <option value="">Semua kategori</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <label className="inline-flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} className="size-4 accent-accent" />
          Hanya stok rendah/habis
        </label>
        <p className="text-sm text-fg-muted md:ml-auto" aria-live="polite">
          {rows.length} produk
        </p>
      </div>

      {rows.length === 0 ? (
        filtering ? (
          <EmptyState
            icon={PackageSearch}
            title="Tidak ada produk yang cocok"
            description="Ubah kata kunci atau filter."
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setQ("");
                  setCat("");
                  setLowOnly(false);
                }}
              >
                Hapus filter
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Boxes}
            title="Belum ada produk"
            description="Tambahkan produk pertama untuk mulai mencatat stok."
            action={
              <Button size="sm" onClick={onAdd}>
                Tambah produk
              </Button>
            }
          />
        )
      ) : (
        <>
          {/* Mobile: cards, so every action stays reachable without sideways scrolling */}
          <ul className="space-y-3 md:hidden">
            {rows.map((p) => (
              <li key={p.id} className="rounded-lg border border-border bg-bg p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-xs text-fg-muted">
                      <span className="font-mono">{p.sku}</span> · {p.category}
                    </p>
                  </div>
                  <StatusBadge p={p} />
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <dt className="text-xs text-fg-muted">Stok</dt>
                    <dd className="font-semibold tabular-nums">
                      {nf.format(p.stock)} {p.unit}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-fg-muted">Min</dt>
                    <dd className="tabular-nums">{nf.format(p.min)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-fg-muted">Harga</dt>
                    <dd className="tabular-nums">{formatIdr(p.price)}</dd>
                  </div>
                </dl>
                <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
                  <Button size="sm" variant="secondary" onClick={() => onMove(p, "in")} aria-label={`Stok masuk ${p.name}`}>
                    <ArrowDownToLine className="size-4" aria-hidden /> Masuk
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => onMove(p, "out")}
                    disabled={p.stock <= 0}
                    aria-label={`Stok keluar ${p.name}`}
                  >
                    <ArrowUpFromLine className="size-4" aria-hidden /> Keluar
                  </Button>
                  <span className="ml-auto flex gap-1">
                    <IconBtn label={`Stock opname ${p.name}`} onClick={() => onMove(p, "adjust")}>
                      <Scale />
                    </IconBtn>
                    <IconBtn label={`Ubah ${p.name}`} onClick={() => onEdit(p)}>
                      <Pencil />
                    </IconBtn>
                    <IconBtn label={`Hapus ${p.name}`} onClick={() => onDelete(p)} danger>
                      <Trash2 />
                    </IconBtn>
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden md:block">
            <DataTable<Product>
              caption="Daftar produk"
              rows={rows}
              rowKey={(p) => p.id}
              empty={
                filtering ? (
                  <EmptyState
                    icon={PackageSearch}
                    title="Tidak ada produk yang cocok"
                    description="Ubah kata kunci atau filter."
                    action={
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setQ("");
                          setCat("");
                          setLowOnly(false);
                        }}
                      >
                        Hapus filter
                      </Button>
                    }
                  />
                ) : (
                  <EmptyState
                    icon={Boxes}
                    title="Belum ada produk"
                    description="Tambahkan produk pertama untuk mulai mencatat stok."
                    action={
                      <Button size="sm" onClick={onAdd}>
                        Tambah produk
                      </Button>
                    }
                  />
                )
              }
              columns={[
                {
                  key: "name",
                  header: "Produk",
                  cell: (p) => (
                    <div className="min-w-48">
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-xs text-fg-muted">
                        <span className="font-mono">{p.sku}</span> · {p.category}
                        {p.supplierId && supplierName.get(p.supplierId) ? ` · ${supplierName.get(p.supplierId)}` : ""}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "stock",
                  header: "Stok",
                  align: "right",
                  cell: (p) => (
                    <span className="font-semibold">
                      {nf.format(p.stock)} <span className="font-normal text-fg-muted">{p.unit}</span>
                    </span>
                  ),
                },
                { key: "min", header: "Min", align: "right", cell: (p) => nf.format(p.min) },
                { key: "price", header: "Harga jual", align: "right", cell: (p) => formatIdr(p.price) },
                { key: "status", header: "Status", cell: (p) => <StatusBadge p={p} /> },
                {
                  key: "actions",
                  header: "Aksi",
                  cell: (p) => (
                    <div className="flex justify-end gap-1">
                      <IconBtn label={`Stok masuk ${p.name}`} onClick={() => onMove(p, "in")}>
                        <ArrowDownToLine />
                      </IconBtn>
                      <IconBtn label={`Stok keluar ${p.name}`} onClick={() => onMove(p, "out")} disabled={p.stock <= 0}>
                        <ArrowUpFromLine />
                      </IconBtn>
                      <IconBtn label={`Stock opname ${p.name}`} onClick={() => onMove(p, "adjust")}>
                        <Scale />
                      </IconBtn>
                      <IconBtn label={`Ubah ${p.name}`} onClick={() => onEdit(p)}>
                        <Pencil />
                      </IconBtn>
                      <IconBtn label={`Hapus ${p.name}`} onClick={() => onDelete(p)} danger>
                        <Trash2 />
                      </IconBtn>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </>
      )}
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  children,
  disabled,
  danger,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md text-fg-muted transition-colors disabled:opacity-40 [&>svg]:size-4",
        danger ? "hover:bg-danger-soft hover:text-danger" : "hover:bg-surface-2 hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}

// ---------------- Movements ----------------

export function MovementsView({ state }: { state: InventoryState }) {
  const [type, setType] = useState<MovementType | "">("");
  const rows = state.movements.filter((m) => !type || m.type === type);
  return (
    <div className="space-y-4">
      <div role="group" aria-label="Filter jenis" className="flex flex-wrap gap-2">
        {(["", "in", "out", "adjust"] as const).map((t) => (
          <button
            key={t || "all"}
            type="button"
            aria-pressed={type === t}
            onClick={() => setType(t)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
              type === t ? "border-accent bg-accent text-on-accent" : "border-border bg-bg hover:border-accent",
            )}
          >
            {t ? movementLabel[t] : "Semua"}
          </button>
        ))}
      </div>
      <DataTable<Movement>
        caption="Riwayat pergerakan stok"
        rows={rows}
        rowKey={(m) => m.id}
        empty={<EmptyState title="Belum ada pergerakan" description="Catat stok masuk atau keluar dari halaman Produk." />}
        columns={[
          { key: "at", header: "Waktu", cell: (m) => <span className="whitespace-nowrap text-fg-muted">{formatDateTime(m.at)}</span> },
          { key: "product", header: "Produk", cell: (m) => <span className="font-semibold">{m.productName}</span> },
          { key: "type", header: "Jenis", cell: (m) => <MoveBadge type={m.type} /> },
          { key: "qty", header: "Jumlah", align: "right", cell: (m) => <Qty m={m} /> },
          { key: "after", header: "Stok akhir", align: "right", cell: (m) => nf.format(m.stockAfter) },
          { key: "note", header: "Keterangan", cell: (m) => <span className="text-fg-muted">{m.note || "–"}</span> },
        ]}
      />
    </div>
  );
}

// ---------------- Suppliers ----------------

export function SuppliersView({ state }: { state: InventoryState }) {
  const count = (id: string) => state.products.filter((p) => p.supplierId === id).length;
  return (
    <DataTable
      caption="Daftar supplier"
      rows={state.suppliers}
      rowKey={(s) => s.id}
      columns={[
        { key: "name", header: "Supplier", cell: (s) => <span className="font-semibold">{s.name}</span> },
        { key: "contact", header: "Kontak", cell: (s) => s.contact || "–" },
        { key: "phone", header: "Telepon", cell: (s) => <span className="whitespace-nowrap">{s.phone || "–"}</span> },
        { key: "city", header: "Kota", cell: (s) => s.city || "–" },
        { key: "count", header: "Produk", align: "right", cell: (s) => count(s.id) },
      ]}
    />
  );
}
