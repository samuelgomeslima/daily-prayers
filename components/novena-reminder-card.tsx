import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { useNovenaReminders } from '@/hooks/use-novena-reminders';
import { describeNovena, isCustomNovena, novenaDayOn } from '@/utils/novena-reminders';

/** Appears from the eve to the last day of a novena that the person chose. */
export function NovenaReminderCard() {
  const { language, t } = useLanguage();
  const { isReady, today } = useDevotion();
  const { novenas, reload } = useNovenaReminders();

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const current = isReady
    ? (novenas ?? []).filter((novena) => novenaDayOn(novena, today) !== null)
    : [];

  if (current.length === 0) {
    return null;
  }

  return (
    <RowGroup title={t('Suas novenas')}>
      {current.map((novena) => (
        <LinkRow
          key={novena.id}
          icon="calendar"
          title={isCustomNovena(novena) ? novena.title : t(novena.title)}
          description={describeNovena(novena, today, language, t)}
          leavesArea
          href={
            // The app has no words for a novena that the person wrote.
            isCustomNovena(novena)
              ? '/novena-reminders'
              : { pathname: '/novenas', params: { open: novena.id } }
          }
        />
      ))}
    </RowGroup>
  );
}
