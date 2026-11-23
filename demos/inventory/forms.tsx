"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { InputField, SelectField, TextareaField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { formatIdr } from "@/content/apps";
import { newId } from "@/demos/store";
import { categories, units, type MovementType, type Product, type Supplier } from "./model";

function int(v: FormDataEntryValue | null) {
  const n = Number(String(v ?? "").replace(/\./g, "").trim());
  return Number.isFinite(n) ? Math.round(n) : NaN;
}

// ---------------- Product ----------------

export function ProductModal({
  open,
  product,
  suppliers,
  existingSkus,
  onClose,
  onSave,
}: {
  open: boolean;
  product: Product | null; // null = new
  suppliers: Supplier[];
  existingSkus: string[];
  onClose: () => void;
  onSave: (p: Product) => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const formId = "product-form";

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const sku = String(fd.get("sku") ?? "").trim().toUpperCase();
    const name = String(fd.get("name") ?? "").trim();
    const cost = int(fd.get("cost"));
    const price = int(fd.get("price"));
    const min = int(fd.get("min"));
    const stock = product ? product.stock : int(fd.get("stock"));
    const err: Record<string, string> = {};
    if (!sku) err.sku = "SKU wajib diisi.";
    else if (existingSkus.includes(sku) && sku !== product?.sku) err.sku = "SKU sudah dipakai produk lain.";
    if (name.length < 2) err.name = "Nama produk minimal 2 karakter.";
    if (!(cost >= 0)) err.cost = "Isi angka 0 atau lebih.";
    if (!(price >= 0)) err.price = "Isi angka 0 atau lebih.";
    else if (price < cost) err.price = "Harga jual lebih rendah dari harga beli.";
    if (!(min >= 0)) err.min = "Isi angka 0 atau lebih.";
    if (!product && !(stock >= 0)) err.stock = "Isi angka 0 atau lebih.";
    setErrors(err);
    if (Object.keys(err).length) return;
    onSave({
      id: product?.id ?? newId(),
      sku,
      name,
      category: String(fd.get("category")),
      unit: String(fd.get("unit")),
      cost,
      price,
      min,
      stock,
      supplierId: String(fd.get("supplierId") || "") || null,
    });
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        setErrors({});
        onClose();
      }}
      title={product ? "Ubah produk" : "Tambah produk"}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={formId}>
            Simpan
          </Button>
        </>
      }
    >
      {/* key resets uncontrolled fields when switching product */}
      <form id={formId} key={product?.id ?? "new"} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <InputField label="SKU" name="sku" defaultValue={product?.sku} placeholder="MBR-015" required error={errors.sku} />
        <InputField label="Nama produk" name="name" defaultValue={product?.name} required error={errors.name} />
        <SelectField label="Kategori" name="category" defaultValue={product?.category ?? categories[0]} options={categories.map((c) => ({ value: c, label: c }))} />
        <SelectField label="Satuan" name="unit" defaultValue={product?.unit ?? units[0]} options={units.map((u) => ({ value: u, label: u }))} />
        <InputField label="Harga beli (Rp)" name="cost" type="number" min={0} inputMode="numeric" defaultValue={product?.cost} required error={errors.cost} />
        <InputField label="Harga jual (Rp)" name="price" type="number" min={0} inputMode="numeric" defaultValue={product?.price} required error={errors.price} />
        {!product && <InputField label="Stok awal" name="stock" type="number" min={0} inputMode="numeric" defaultValue={0} error={errors.stock} />}
        <InputField label="Stok minimum" name="min" type="number" min={0} inputMode="numeric" defaultValue={product?.min ?? 5} hint="Peringatan muncul di bawah angka ini." error={errors.min} />
        <SelectField
          className="sm:col-span-2"
          label="Supplier"
          name="supplierId"
          defaultValue={product?.supplierId ?? ""}
          placeholder="Tanpa supplier"
          options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
        />
        {product && <p className="text-xs text-fg-muted sm:col-span-2">Untuk mengubah jumlah stok, gunakan Stok masuk / keluar agar tercatat di riwayat.</p>}
      </form>
    </Modal>
  );
}

// ---------------- Stock movement ----------------

export function StockModal({
  open,
  product,
  kind,
  onClose,
  onSave,
}: {
  open: boolean;
  product: Product | null;
  kind: MovementType;
  onClose: () => void;
  onSave: (qty: number, note: string) => void;
}) {
  const [error, setError] = useState<string>();
  const formId = "stock-form";
  if (!product) return null;
  const title = kind === "in" ? "Stok masuk" : kind === "out" ? "Stok keluar" : "Penyesuaian stok";

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!product) return;
    const fd = new FormData(e.currentTarget);
    const qty = int(fd.get("qty"));
    const note = String(fd.get("note") ?? "").trim().slice(0, 120);
    if (kind === "adjust") {
      if (!(qty >= 0)) return setError("Isi jumlah stok hasil hitung fisik (0 atau lebih).");
      if (qty === product.stock) return setError("Jumlahnya sama dengan stok di sistem, tidak ada yang perlu disesuaikan.");
      setError(undefined);
      return onSave(qty - product.stock, note || "Stock opname");
    }
    if (!(qty > 0)) return setError("Isi jumlah lebih dari 0.");
    if (kind === "out" && qty > product.stock) return setError(`Stok tidak cukup. Tersedia ${product.stock} ${product.unit}.`);
    setError(undefined);
    onSave(qty, note);
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        setError(undefined);
        onClose();
      }}
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={formId}>
            Simpan
          </Button>
        </>
      }
    >
      <form id={formId} key={`${product.id}-${kind}`} onSubmit={submit} noValidate className="grid gap-4">
        <div className="rounded-md bg-surface px-4 py-3 text-sm">
          <p className="font-semibold">{product.name}</p>
          <p className="text-fg-muted">
            Stok sekarang: <span className="font-semibold tabular-nums text-fg">{product.stock}</span> {product.unit} · Nilai {formatIdr(product.stock * product.cost)}
          </p>
        </div>
        <InputField
          label={kind === "adjust" ? `Jumlah hasil hitung fisik (${product.unit})` : `Jumlah (${product.unit})`}
          name="qty"
          type="number"
          min={kind === "adjust" ? 0 : 1}
          inputMode="numeric"
          autoFocus
          required
          error={error}
        />
        <TextareaField
          label="Keterangan"
          name="note"
          maxLength={120}
          placeholder={kind === "in" ? "mis. PO-1103 dari supplier" : kind === "out" ? "mis. Kirim ke outlet Dago" : "mis. Stock opname bulanan"}
        />
      </form>
    </Modal>
  );
}

// ---------------- Supplier ----------------

export function SupplierModal({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (s: Supplier) => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const formId = "supplier-form";

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const s: Supplier = {
      id: newId(),
      name: String(fd.get("name") ?? "").trim(),
      contact: String(fd.get("contact") ?? "").trim(),
      phone: String(fd.get("phone") ?? "").trim(),
      city: String(fd.get("city") ?? "").trim(),
    };
    const err: Record<string, string> = {};
    if (s.name.length < 2) err.name = "Nama supplier minimal 2 karakter.";
    setErrors(err);
    if (Object.keys(err).length) return;
    e.currentTarget.reset();
    onSave(s);
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        setErrors({});
        onClose();
      }}
      title="Tambah supplier"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={formId}>
            Simpan
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <InputField className="sm:col-span-2" label="Nama supplier" name="name" required error={errors.name} />
        <InputField label="Nama kontak" name="contact" />
        <InputField label="Telepon" name="phone" type="tel" />
        <InputField className="sm:col-span-2" label="Kota" name="city" />
      </form>
    </Modal>
  );
}
