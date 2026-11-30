import { useMemo, useSyncExternalStore } from "react";
import { rates, sampleTrip } from "./data";
import { resolveToday } from "./lib/dates";
import { formatMoney, totalInHome } from "./lib/money";
import { Header } from "./components/Header";
import { BoardingPass } from "./components/BoardingPass";
import { Tabs, tabFromHash, type TabId } from "./components/Tabs";
import { countdown } from "./features/countdown/countdown";
import { Itinerary } from "./features/itinerary/Itinerary";
import { Packing } from "./features/packing/Packing";
import { usePacking } from "./features/packing/usePacking";
import { Expenses } from "./features/expenses/Expenses";
import { useExpenses } from "./features/expenses/useExpenses";
import { useTheme } from "./features/theme/useTheme";

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function useCurrentTab(): TabId {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash);
  return tabFromHash(hash);
}

export function App() {
  const trip = sampleTrip;
  const today = useMemo(() => resolveToday(window.location.search), []);
  const tab = useCurrentTab();
  const left = countdown(today, trip.days);
  const packing = usePacking(trip.packing);
  const expenses = useExpenses(trip.expenses);
  const theme = useTheme();

  const badges: Record<TabId, string> = {
    itinerary: `${trip.days.length} days`,
    packing: `${packing.packed}/${packing.total}`,
    expenses: formatMoney(totalInHome(expenses.expenses, rates), trip.homeCurrency),
  };

  return (
    <>
      <Header
        tripName={trip.name}
        travellers={trip.travellers}
        countdownLabel={left.label}
        theme={theme.theme}
        onThemeChange={theme.setTheme}
      />
      <main className="wrap">
        <BoardingPass trip={trip} countdown={left} />
        <Tabs current={tab} badges={badges} />
        {tab === "itinerary" ? <Itinerary trip={trip} /> : null}
        {tab === "packing" ? (
          <Packing
            categories={trip.packing}
            days={trip.days}
            state={packing}
            countdownLabel={left.label}
          />
        ) : null}
        {tab === "expenses" ? <Expenses trip={trip} rates={rates} state={expenses} /> : null}
      </main>
    </>
  );
}
