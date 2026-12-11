"use client";

import { Check, Droplets } from "lucide-react";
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
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:py-12">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-[8px] border border-rule bg-surface lg:grid-cols-12">
        <section
          aria-hidden="true"
          className="flex h-28 flex-col justify-between bg-well p-6 text-white lg:col-span-5 lg:h-auto lg:p-10"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-white/90">
            <Droplets className="h-4 w-4" strokeWidth={1.75} />
            <span>{t("app.title")}</span>
          </div>

          <div className="hidden space-y-6 lg:block">
            <h2 className="text-3xl font-bold leading-tight text-white">
              {t("login.hero_tagline")}
            </h2>
            <ul className="space-y-3 border-t border-white/20 pt-5 text-sm text-white/90">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{t("login.hero_bullet_1")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{t("login.hero_bullet_2")}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{t("login.hero_bullet_3")}</span>
              </li>
            </ul>
          </div>

          <p className="hidden border-t border-white/20 pt-4 text-xs text-white/80 lg:block">
            {t("footer.note")}
          </p>
        </section>

        <section className="p-6 sm:p-10 lg:col-span-7">
          <div className="max-w-md">
            <h1 className="text-2xl font-bold text-ink sm:text-[32px]">
              {t("login.title")}
            </h1>
            <p className="mt-1 max-w-[70ch] text-sm text-ink-muted">
              {t("login.subtitle")}
            </p>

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
                <legend className="block text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  {t("login.role")}
                </legend>
                <div className="grid grid-cols-2 gap-1 rounded-[6px] border border-rule bg-paper p-1">
                  {(["planner", "officer"] as const).map((option) => {
                    const selected = role === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setRole(option)}
                        aria-pressed={selected}
                        className={`min-h-[44px] rounded-[4px] px-3 py-2 text-xs font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay sm:text-sm ${
                          selected
                            ? "bg-surface text-ink underline decoration-clay decoration-2 underline-offset-4"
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
