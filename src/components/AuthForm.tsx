"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { authClient } from "@/lib/auth/client";

interface AuthFormProps {
  redirectTo: string;
}

export default function AuthForm({ redirectTo }: AuthFormProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      if (mode === "sign-up") {
        const result = await authClient.signUp.email({ name: name.trim(), email, password });
        if (result.error) {
          setErrorMessage(result.error.message ?? t("authCreateError"));
          return;
        }

        const sessionResult = await authClient.getSession();
        if (sessionResult.error) {
          setErrorMessage(sessionResult.error.message ?? t("authCheckError"));
          return;
        }
        if (sessionResult.data?.user) {
          router.replace(redirectTo);
          router.refresh();
          return;
        }

        setMode("sign-in");
        setPassword("");
        setMessage(t("accountReady"));
        return;
      }

      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        setErrorMessage(result.error.message ?? t("authSignInError"));
        return;
      }
      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t("authCompleteError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignOut() {
    setErrorMessage("");
    const result = await authClient.signOut();
    if (result.error) {
      setErrorMessage(result.error.message ?? t("authSignOutError"));
      return;
    }
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12">
      <section className="w-full max-w-md rounded-[2rem] border border-blush/80 bg-surface p-6 shadow-[0_24px_70px_rgba(0,0,0,0.38)] sm:p-9">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-ink">
          <ArrowLeft size={15} /> {t("backToBela")}
        </Link>
        <div className="mt-8 flex h-12 w-12 items-center justify-center rounded-full bg-blush/50 text-accent">
          <Sparkles size={21} strokeWidth={1.6} />
        </div>
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">{t("tagline")}</p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight text-ink">{t("yourBelaAccount")}</h1>

        {sessionPending ? (
          <p className="mt-6 text-sm text-muted">{t("checkingAccount")}</p>
        ) : session?.user ? (
          <div className="mt-6">
            <p className="text-sm leading-6 text-muted">{t("signedInAs")} <span className="font-semibold text-ink">{session.user.email}</span>.</p>
            <Link href="/studio" className="mt-6 flex h-12 items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-white shadow-[0_0_20px_rgba(255,46,110,0.28)] transition-all duration-300 hover:bg-accent-hover hover:shadow-[0_0_28px_rgba(255,46,110,0.45)]">
              {t("openStylistStudio")} <ArrowRight size={16} />
            </Link>
            <button type="button" onClick={handleSignOut} className="mt-3 h-11 w-full rounded-full border border-blush text-sm font-medium text-ink transition hover:border-accent">
              {t("signOut")}
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 rounded-full bg-canvas p-1">
              {(["sign-in", "sign-up"] as const).map((nextMode) => (
                <button
                  key={nextMode}
                  type="button"
                  aria-pressed={mode === nextMode}
                  onClick={() => {
                    setMode(nextMode);
                    setMessage("");
                    setErrorMessage("");
                  }}
                  className={`h-10 rounded-full text-xs font-semibold transition ${mode === nextMode ? "bg-surface text-ink shadow-sm" : "text-muted"}`}
                >
                  {nextMode === "sign-in" ? t("signIn") : t("createAccount")}
                </button>
              ))}
            </div>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === "sign-up" && (
                <label className="block text-xs font-medium text-muted">
                  {t("yourNameLabel")}
                  <input
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-blush bg-surface-elevated px-3 text-sm text-ink outline-none transition-all duration-300 focus:border-accent focus:shadow-[0_0_16px_rgba(255,46,110,0.12)]"
                  />
                </label>
              )}
              <label className="block text-xs font-medium text-muted">
                {t("email")}
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-blush bg-surface-elevated px-3 text-sm text-ink outline-none transition-all duration-300 focus:border-accent focus:shadow-[0_0_16px_rgba(255,46,110,0.12)]"
                />
              </label>
              <label className="block text-xs font-medium text-muted">
                {t("password")}
                <input
                  required
                  minLength={8}
                  type="password"
                  autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-blush bg-surface-elevated px-3 text-sm text-ink outline-none transition-all duration-300 focus:border-accent focus:shadow-[0_0_16px_rgba(255,46,110,0.12)]"
                />
              </label>
              {message && <p role="status" className="rounded-xl bg-blush/40 px-3 py-2.5 text-xs leading-5 text-muted">{message}</p>}
              {errorMessage && <p role="alert" className="rounded-xl border border-rose-400/25 bg-rose-950/60 px-3 py-2.5 text-xs leading-5 text-rose-200">{errorMessage}</p>}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-white shadow-[0_0_20px_rgba(255,46,110,0.28)] transition-all duration-300 hover:bg-accent-hover hover:shadow-[0_0_28px_rgba(255,46,110,0.45)] disabled:opacity-50"
              >
                {isSubmitting ? t("pleaseWait") : mode === "sign-in" ? t("signIn") : t("createAccount")}
                {!isSubmitting && <ArrowRight size={16} />}
              </button>
            </form>
          </>
        )}
        {errorMessage && session?.user && <p role="alert" className="mt-4 rounded-xl border border-rose-400/25 bg-rose-950/60 px-3 py-2.5 text-xs leading-5 text-rose-200">{errorMessage}</p>}
      </section>
    </main>
  );
}
