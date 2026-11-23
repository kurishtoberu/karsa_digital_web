"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ToastProvider, useToast } from "@/components/ui/toast";
import { Tabs } from "@/components/ui/tabs";
import { InputField } from "@/components/ui/field";

function Inner() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setOpen(true)}>Buka modal</Button>
        <Button variant="secondary" onClick={() => toast("Produk berhasil ditambahkan")}>
          Toast sukses
        </Button>
        <Button variant="secondary" onClick={() => toast("Stok tidak cukup", "danger")}>
          Toast error
        </Button>
        <Button variant="ghost" onClick={() => toast("Data demo di-reset", "info")}>
          Toast info
        </Button>
      </div>

      <Tabs
        label="Contoh tab industri"
        items={[
          { id: "retail", label: "Retail", content: <p className="text-fg-muted">POS, Inventory, dan CRM untuk toko.</p> },
          { id: "fnb", label: "F&B", content: <p className="text-fg-muted">POS dan Absensi untuk restoran & kafe.</p> },
          { id: "distribusi", label: "Distribusi", content: <p className="text-fg-muted">WMS dan Inventory untuk gudang.</p> },
        ]}
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Tambah produk"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={() => {
                setOpen(false);
                toast("Produk disimpan");
              }}
            >
              Simpan
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <InputField label="Nama produk" placeholder="Kopi Susu Gula Aren 250ml" required />
          <InputField label="Stok awal" type="number" defaultValue={24} />
        </div>
      </Modal>
    </div>
  );
}

export function InteractiveDemo() {
  return (
    <ToastProvider>
      <Inner />
    </ToastProvider>
  );
}
