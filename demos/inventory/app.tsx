"use client";

import { useState } from "react";
import { ArrowLeftRight, Download, LayoutDashboard, Package, Plus, Truck } from "lucide-react";
import { DemoShell, type DemoView } from "@/components/demo/demo-shell";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ToastProvider, useToast } from "@/components/ui/toast";
import { newId, useDemoStore } from "@/demos/store";
import { ProductModal, StockModal, SupplierModal } from "./forms";
import { inventoryReducer, seedInventory, STORAGE_KEY, type MovementType, type Product } from "./model";
import { DashboardView, MovementsView, ProductsView, SuppliersView } from "./views";

const views: DemoView[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "produk", label: "Produk", icon: Package },
  { id: "pergerakan", label: "Pergerakan stok", icon: ArrowLeftRight },
  { id: "supplier", label: "Supplier", icon: Truck },
];

function csvEscape(v: string | number) {
  const s = String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function InventoryDemo() {
  const [state, dispatch, reset] = useDemoStore(STORAGE_KEY, seedInventory, inventoryReducer);
  const [view, setView] = useState("dashboard");
  const toast = useToast();

  const [editing, setEditing] = useState<{ open: boolean; product: Product | null }>({ open: false, product: null });
  const [moving, setMoving] = useState<{ product: Product; kind: MovementType } | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [addingSupplier, setAddingSupplier] = useState(false);

  // Always show the latest version of the product in the stock modal.
  const movingProduct = moving ? state.products.find((p) => p.id === moving.product.id) ?? null : null;

  function exportCsv() {
    const header = ["SKU", "Nama", "Kategori", "Satuan", "Stok", "Minimum", "Harga beli", "Harga jual"];
    const lines = state.products.map((p) => [p.sku, p.name, p.category, p.unit, p.stock, p.min, p.cost, p.price].map(csvEscape).join(","));
    const blob = new Blob(["﻿" + [header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "karsa-inventory-demo.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("File CSV diunduh");
  }

  const actions =
    view === "produk" ? (
      <>
        <Button variant="secondary" size="sm" onClick={exportCsv}>
          <Download className="size-4" aria-hidden /> Ekspor CSV
        </Button>
        <Button size="sm" onClick={() => setEditing({ open: true, product: null })}>
          <Plus className="size-4" aria-hidden /> Tambah produk
        </Button>
      </>
    ) : view === "supplier" ? (
      <Button size="sm" onClick={() => setAddingSupplier(true)}>
        <Plus className="size-4" aria-hidden /> Tambah supplier
      </Button>
    ) : view === "dashboard" ? (
      <Button size="sm" onClick={() => setView("produk")}>
        <Package className="size-4" aria-hidden /> Kelola produk
      </Button>
    ) : null;

  return (
    <DemoShell slug="inventory" appName="Karsa Inventory" views={views} active={view} onChange={setView} onReset={reset} actions={actions}>
      {view === "dashboard" && <DashboardView state={state} onStockIn={(p) => setMoving({ product: p, kind: "in" })} goTo={setView} />}
      {view === "produk" && (
        <ProductsView
          state={state}
          onAdd={() => setEditing({ open: true, product: null })}
          onEdit={(p) => setEditing({ open: true, product: p })}
          onDelete={setDeleting}
          onMove={(p, kind) => setMoving({ product: p, kind })}
        />
      )}
      {view === "pergerakan" && <MovementsView state={state} />}
      {view === "supplier" && <SuppliersView state={state} />}

      <ProductModal
        open={editing.open}
        product={editing.product}
        suppliers={state.suppliers}
        existingSkus={state.products.map((p) => p.sku)}
        onClose={() => setEditing({ open: false, product: null })}
        onSave={(p) => {
          dispatch({ type: "product/save", product: p });
          toast(editing.product ? "Produk diperbarui" : "Produk ditambahkan");
          setEditing({ open: false, product: null });
        }}
      />

      <StockModal
        open={Boolean(moving)}
        product={movingProduct}
        kind={moving?.kind ?? "in"}
        onClose={() => setMoving(null)}
        onSave={(qty, note) => {
          if (!moving) return;
          dispatch({ type: "stock/move", id: newId(), productId: moving.product.id, kind: moving.kind, qty, note, at: new Date().toISOString() });
          toast(moving.kind === "in" ? `Stok masuk ${qty} dicatat` : moving.kind === "out" ? `Stok keluar ${qty} dicatat` : "Stok disesuaikan");
          setMoving(null);
        }}
      />

      <SupplierModal
        open={addingSupplier}
        onClose={() => setAddingSupplier(false)}
        onSave={(s) => {
          dispatch({ type: "supplier/save", supplier: s });
          toast("Supplier ditambahkan");
          setAddingSupplier(false);
        }}
      />

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Hapus produk?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)}>
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleting) {
                  dispatch({ type: "product/delete", id: deleting.id });
                  toast(`${deleting.name} dihapus`);
                }
                setDeleting(null);
              }}
            >
              Hapus
            </Button>
          </>
        }
      >
        <p className="text-sm text-fg-muted">
          <span className="font-semibold text-fg">{deleting?.name}</span> akan dihapus dari daftar produk. Riwayat pergerakannya tetap tersimpan.
        </p>
      </Modal>
    </DemoShell>
  );
}

export default function InventoryApp() {
  return (
    <ToastProvider>
      <InventoryDemo />
    </ToastProvider>
  );
}
