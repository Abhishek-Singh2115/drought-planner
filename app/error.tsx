"use client";

import { useApp } from "../components/AppProvider";
import { Button } from "../components/ui/Button";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useApp();

  return (
    <main className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-16">
      <h1 className="text-[28px] font-semibold leading-[34px] text-ink">
        {t("error.title")}
      </h1>
      <Button variant="primary" onClick={reset}>
        {t("error.retry")}
      </Button>
    </main>
  );
}
