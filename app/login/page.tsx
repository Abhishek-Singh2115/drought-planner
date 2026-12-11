"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useApp } from "../../components/AppProvider";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { CardSkeleton } from "../../components/ui/Skeleton";
import type { UserRole } from "../../lib/types";

export default function LoginPage() {
  const router = useRouter();
  const { hydrated, session, login, loadDemoSession, t } = useApp();
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<UserRole>("planner");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated && session) {
      router.replace("/dashboard");
    }
  }, [hydrated, session, router]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!username.trim()) {
      setError(t("login.username_required"));
      return;
    }
    setError(null);
    login(username, role);
    router.push("/dashboard");
  };

  const handleLoadDemo = () => {
    setError(null);
    loadDemoSession();
    router.push("/dashboard");
  };

  if (!hydrated) {
    return <CardSkeleton />;
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-5xl items-center px-4 py-10">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-[6px] border border-rule bg-paper lg:grid-cols-2">
        <section
          aria-hidden="true"
          className="contour-bg hidden flex-col justify-between border-r border-rule bg-paper-alt/60 p-10 lg:flex"
        >
          <div>
            <div className="inline-flex items-center gap-2 border-b border-rule pb-2 text-xs font-semibold uppercase tracking-[0.08em] text-well">
              <svg
                viewBox="0 0 20 24"
                className="h-4 w-3.5 text-well"
                fill="currentColor"
              >
                <path d="M10 1C10 1 2 10.2 2 15.5C2 19.6 5.6 23 10 23C14.4 23 18 19.6 18 15.5C18 10.2 10 1 10 1Z" />
              </svg>
              <span>{t("app.title")}</span>
            </div>

            <h2 className="mt-6 text-3xl font-semibold leading-[1.2] tracking-[-0.02em] text-ink">
              {t("login.hero_tagline")}
            </h2>
            <p className="mt-2 text-sm text-ink-muted">{t("app.subtitle")}</p>

            <ul className="mt-8 space-y-4 border-t border-rule pt-6 text-sm text-ink">
              <li className="flex items-start gap-3">
                <Check className="mt-1 h-4 w-4 shrink-0 text-well" />
                <span>{t("login.hero_bullet_1")}</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="mt-1 h-4 w-4 shrink-0 text-well" />
                <span>{t("login.hero_bullet_2")}</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="mt-1 h-4 w-4 shrink-0 text-well" />
                <span>{t("login.hero_bullet_3")}</span>
              </li>
            </ul>
          </div>

          <p className="border-t border-rule pt-4 text-xs uppercase tracking-[0.08em] text-ink-muted">
            {t("footer.note")}
          </p>
        </section>

        <section className="p-6 sm:p-10">
          <div className="mx-auto max-w-md">
            <h1 className="text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-ink">
              {t("login.title")}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">{t("login.subtitle")}</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <Input
                id="login-username"
                type="text"
                label={t("login.username")}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t("login.username_placeholder")}
                error={error}
                required
              />

              <fieldset className="space-y-1.5">
                <legend className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  {t("login.role")}
                </legend>
                <div className="grid grid-cols-2 gap-1 rounded-[4px] border border-rule bg-paper-alt p-1">
                  {(["planner", "officer"] as const).map((option) => {
                    const selected = role === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setRole(option)}
                        aria-pressed={selected}
                        className={`rounded-[4px] px-3 py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-clay sm:text-sm ${
                          selected
                            ? "bg-paper text-ink underline decoration-clay decoration-2 underline-offset-4"
                            : "text-ink-muted hover:text-ink"
                        }`}
                      >
                        {t(`login.role.${option}`)}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <Button type="submit" variant="primary" className="w-full">
                {t("login.submit")}
              </Button>
            </form>

            <div className="mt-6 border-t border-rule pt-5">
              <Button
                type="button"
                variant="secondary"
                onClick={handleLoadDemo}
                className="w-full border-well/50 text-well hover:bg-paper-alt"
              >
                {t("login.demo")}
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
