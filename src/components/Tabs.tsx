export const TAB_IDS = ["itinerary", "packing", "expenses"] as const;
export type TabId = (typeof TAB_IDS)[number];

export function isTabId(value: string): value is TabId {
  return (TAB_IDS as readonly string[]).includes(value);
}

/** The tab named by the address hash, e.g. "#packing". Unknown or empty hash → Itinerary. */
export function tabFromHash(hash: string): TabId {
  const id = hash.replace(/^#/, "");
  return isTabId(id) ? id : "itinerary";
}

const TITLES: Record<TabId, string> = {
  itinerary: "Itinerary",
  packing: "Packing",
  expenses: "Expenses",
};

export function tabTitle(id: TabId): string {
  return TITLES[id];
}

interface TabsProps {
  current: TabId;
  /** Small badge next to each tab title, e.g. "8 days". */
  badges: Record<TabId, string>;
}

export function Tabs({ current, badges }: TabsProps) {
  return (
    <nav className="tabs" aria-label="Trip sections">
      {TAB_IDS.map((id) => (
        <a
          key={id}
          className="tab"
          href={`#${id}`}
          aria-current={id === current ? "page" : undefined}
        >
          {TITLES[id]} <span className="n">{badges[id]}</span>
        </a>
      ))}
    </nav>
  );
}
