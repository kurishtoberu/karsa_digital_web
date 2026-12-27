"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputField, SelectField, TextareaField } from "@/components/ui/field";
import { whatsappLink } from "@/content/company";
import { budgets, customBriefMessage, projectTypes, timelines, type CustomBrief } from "@/content/custom";
import { cn } from "@/lib/cn";

const titles = ["Mau buat aplikasi apa?", "Apa yang ingin diselesaikan?", "Kami bicara dengan siapa?"];
const required = ["type", "need", "name"] as const;
const errors = ["Pilih salah satu dulu.", "Tulis kebutuhan Anda, satu kalimat pun cukup.", "Isi nama Anda."];
const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }));

/** Three short steps that end in one ready-written WhatsApp message. The site is static: nothing is stored or sent by us. */
export function CustomForm() {
  const [step, setStep] = useState(0);
  const [brief, setBrief] = useState<CustomBrief>({ type: "", need: "", name: "", timeline: "", budget: "" });
  const [error, setError] = useState("");
  const [opened, setOpened] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(0);

  // The button just pressed may be gone, so focus follows to the new step's title.
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    titleRef.current?.focus();
  }, [step]);

  // Each step is a history entry, so the browser's back button goes one step back instead of losing the answers.
  useEffect(() => {
    function onPop(e: PopStateEvent) {
      const missing = required.findIndex((field) => !brief[field].trim());
      const furthest = missing === -1 ? titles.length - 1 : missing;
      setError("");
      setStep(Math.min(e.state?.customStep ?? 0, furthest));
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [brief]);

  const href = whatsappLink(customBriefMessage(brief));

  function set(key: keyof CustomBrief, value: string) {
    setBrief((prev) => ({ ...prev, [key]: value }));
    setError("");
    setOpened(false);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const field = required[step];
    if (!brief[field].trim()) {
      setError(errors[step]);
      formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
      return;
    }
    if (step < titles.length - 1) {
      window.history.pushState({ customStep: step + 1 }, "");
      setStep(step + 1);
      return;
    }
    window.open(href, "_blank", "noopener,noreferrer");
    setOpened(true);
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      <p className="text-sm font-semibold text-fg-muted">
        Langkah {step + 1} dari {titles.length}
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <div
          className="h-full origin-left rounded-full bg-accent transition-transform duration-300 ease-k"
          style={{ transform: `scaleX(${(step + 1) / titles.length})` }}
        />
      </div>

      <div key={step} className="motion-safe:animate-[k-fade-in_250ms_var(--ease-k)]">
        <h2 ref={titleRef} id="custom-form-title" tabIndex={-1} className="mt-6 text-lg font-bold outline-none">
          {titles[step]}
        </h2>

        {step === 0 && (
          <div role="radiogroup" aria-labelledby="custom-form-title" aria-describedby={error ? "custom-type-error" : undefined} className="mt-4 space-y-2">
            {projectTypes.map((t) => (
              <label
                key={t.id}
                className={cn(
                  "flex min-h-11 cursor-pointer items-start gap-3 rounded-md border px-4 py-3 transition-colors",
                  brief.type === t.id ? "border-accent bg-accent-soft" : "border-border-input hover:border-accent",
                )}
              >
                <input
                  type="radio"
                  name="type"
                  value={t.id}
                  checked={brief.type === t.id}
                  onChange={() => set("type", t.id)}
                  className="mt-0.5 size-4 shrink-0 accent-accent"
                />
                <span>
                  <span className="block text-sm font-semibold">{t.label}</span>
                  <span className="block text-xs text-fg-muted">{t.example}</span>
                </span>
              </label>
            ))}
            {error && (
              <p id="custom-type-error" role="alert" className="text-xs font-medium text-danger">
                {error}
              </p>
            )}
          </div>
        )}

        {step === 1 && (
          <TextareaField
            className="mt-4"
            label="Ceritakan kebutuhan Anda"
            hint="Tidak perlu istilah teknis."
            placeholder="Contoh: pesanan masuk lewat chat dan sering terlewat. Kami ingin pelanggan memesan sendiri."
            name="need"
            rows={6}
            maxLength={1000}
            required
            value={brief.need}
            onChange={(e) => set("need", e.target.value)}
            error={error}
          />
        )}

        {step === 2 && (
          <div className="mt-4 space-y-4">
            <InputField label="Nama" name="name" autoComplete="name" maxLength={80} required value={brief.name} onChange={(e) => set("name", e.target.value)} error={error} />
            <SelectField label="Target waktu (opsional)" name="timeline" placeholder="Pilih" options={toOptions(timelines)} value={brief.timeline} onChange={(e) => set("timeline", e.target.value)} />
            <SelectField label="Kisaran budget (opsional)" name="budget" placeholder="Pilih" options={toOptions(budgets)} value={brief.budget} onChange={(e) => set("budget", e.target.value)} />
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        {step > 0 && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="size-4" aria-hidden /> Kembali
          </Button>
        )}
        <Button type="submit" size="lg" className="flex-1">
          {step < titles.length - 1 ? (
            <>
              Lanjut <ArrowRight className="size-4" aria-hidden />
            </>
          ) : (
            <>
              <MessageCircle className="size-5" aria-hidden /> Kirim<span className="max-sm:hidden">lewat WhatsApp</span>
            </>
          )}
        </Button>
      </div>

      <p className="mt-3 text-sm text-fg-muted" role="status">
        {opened ? (
          <>
            Pesan sudah disiapkan. Tekan kirim di WhatsApp supaya sampai ke kami. WhatsApp tidak terbuka?{" "}
            <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline">
              Buka lagi
            </a>
          </>
        ) : (
          "Jawaban Anda menjadi satu pesan WhatsApp. Situs ini tidak menyimpannya."
        )}
      </p>
    </form>
  );
}
