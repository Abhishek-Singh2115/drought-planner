"use client";

import Link from "next/link";
import { useApp } from "../components/AppProvider";

export default function NotFoundPage() {
  const { t } = useApp();

  return (
    <main className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-16">
      <h1 className="text-[28px] font-semibold leading-[34px] text-ink">
        {t("not_found.title")}
      </h1>
      <Link
        href="/dashboard"
        className="text-sm font-semibold text-clay underline underline-offset-4 hover:text-clay-hover"
      >
        {t("not_found.back")}
      </Link>
    </main>
  );
}
