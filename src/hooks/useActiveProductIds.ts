"use client";

import { useEffect, useState } from "react";

export function useActiveProductIds(ids: string[]) {
  const key = JSON.stringify([...new Set(ids)].sort());
  const [result, setResult] = useState<{ key: string; activeIds: string[]; error: boolean } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const requestedIds: string[] = JSON.parse(key);
    const check = async () => {
      try {
        const activeIds: string[] = [];
        for (let i = 0; i < requestedIds.length; i += 1000) {
          const response = await fetch("/api/products/availability", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids: requestedIds.slice(i, i + 1000) }),
            cache: "no-store",
            signal: controller.signal,
          });
          if (!response.ok) throw new Error("Availability check failed");
          const data = await response.json();
          if (!Array.isArray(data.activeIds)) throw new Error("Invalid availability response");
          activeIds.push(...data.activeIds);
        }
        if (!controller.signal.aborted) setResult({ key, activeIds, error: false });
      } catch {
        if (!controller.signal.aborted) setResult({ key, activeIds: [], error: true });
      }
    };
    void check();
    return () => controller.abort();
  }, [key]);

  const current = result?.key === key ? result : null;
  return {
    activeIds: new Set(current?.activeIds ?? []),
    loading: key !== "[]" && !current,
    error: current?.error ?? false,
  };
}
