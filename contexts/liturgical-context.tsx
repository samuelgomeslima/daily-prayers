import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { toDayKey } from '@/utils/life-plan';
import { getLiturgicalDay, type LiturgicalDay } from '@/utils/liturgical-calendar';

const CHECK_INTERVAL = 60_000;

/** The pages are built ahead of the visit, so the first render cannot know the day. */
const BEFORE_TODAY: LiturgicalDay = { season: 'Tempo Comum', celebration: null, color: 'green' };

const LiturgicalContext = createContext<LiturgicalDay>(BEFORE_TODAY);

export function LiturgicalProvider({ children }: { children: ReactNode }) {
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setToday(toDayKey(new Date()));
    update();
    const timer = setInterval(update, CHECK_INTERVAL);
    const subscription = AppState.addEventListener('change', update);

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  const value = useMemo(() => (today ? getLiturgicalDay(today) : BEFORE_TODAY), [today]);

  return <LiturgicalContext.Provider value={value}>{children}</LiturgicalContext.Provider>;
}

export const useLiturgicalDay = () => useContext(LiturgicalContext);
