import { useCallback, useMemo, useState } from "react";
import type { PackingCategory } from "../../types";

export function itemKey(category: string, item: string): string {
  return `${category}/${item}`;
}

/** Ticks of the sample trip from trip.json. */
export function initialTicks(packing: PackingCategory[]): Set<string> {
  return new Set(packing.flatMap((c) => (c.packed ?? []).map((item) => itemKey(c.category, item))));
}

export interface PackingState {
  isPacked: (category: string, item: string) => boolean;
  toggle: (category: string, item: string) => void;
  /** Clears every tick. */
  reset: () => void;
  packed: number;
  total: number;
}

export function usePacking(packing: PackingCategory[]): PackingState {
  const [ticked, setTicked] = useState(() => initialTicks(packing));

  const toggle = useCallback((category: string, item: string) => {
    const key = itemKey(category, item);
    setTicked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const reset = useCallback(() => setTicked(new Set()), []);

  const isPacked = useCallback(
    (category: string, item: string) => ticked.has(itemKey(category, item)),
    [ticked],
  );

  const { packed, total } = useMemo(() => {
    let packedCount = 0;
    let totalCount = 0;
    for (const c of packing) {
      for (const item of c.items) {
        totalCount += 1;
        if (ticked.has(itemKey(c.category, item))) packedCount += 1;
      }
    }
    return { packed: packedCount, total: totalCount };
  }, [packing, ticked]);

  return { isPacked, toggle, reset, packed, total };
}
