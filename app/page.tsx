"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useApp } from "../components/AppProvider";
import { CardSkeleton } from "../components/ui/Skeleton";

export default function HomePage() {
  const router = useRouter();
  const { hydrated, session } = useApp();

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    router.replace(session ? "/dashboard" : "/login");
  }, [hydrated, session, router]);

  return <CardSkeleton />;
}
