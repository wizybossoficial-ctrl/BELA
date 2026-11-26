"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function StaticAuthPage() {
  const { t } = useLanguage();

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12">
      <section className="w-full max-w-md rounded-[2rem] border border-blush/80 bg-surface p-6 shadow-[0_24px_70px_rgba(30,25,22,0.08)] sm:p-9">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-ink"
        >
          <ArrowLeft size={15} /> {t("backToBela")}
        </Link>
        <div className="mt-8 flex h-12 w-12 items-center justify-center rounded-full bg-blush/50 text-accent">
          <Sparkles size={21} strokeWidth={1.6} />
        </div>
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
          {t("demoMode")}
        </p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight text-ink">
          {t("staticDemoTitle")}
        </h1>
        <p className="mt-4 text-sm leading-6 text-muted">
          {t("staticAuthMessage")}
        </p>
        <Link
          href="/studio"
          className="mt-7 flex h-12 items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-white transition hover:bg-accent-hover"
        >
          {t("openStylistStudio")} <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}
