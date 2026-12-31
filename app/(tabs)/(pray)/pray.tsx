import { Screen } from '@/components/ui/screen';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { getTodayMysterySet, ROSARY_MYSTERY_SETS } from '@/constants/rosary';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';

export default function PrayScreen() {
  const { t } = useLanguage();
  // The page is built ahead of the visit, so the mysteries of the day come after the first render.
  const { isReady } = useDevotion();
  const mysteries = isReady ? getTodayMysterySet(ROSARY_MYSTERY_SETS) : undefined;

  return (
    <Screen title={t('Rezar')}>
      <RowGroup title={t('Terço de hoje')}>
        <LinkRow
          icon="sparkles"
          title={t(mysteries?.title ?? 'Santo Terço')}
          description={t('Abrir o contador com as meditações')}
          href={{ pathname: '/rosaries', params: { open: 'today' } }}
        />
      </RowGroup>
      <RowGroup title={t('Todas as orações')}>
        <LinkRow
          icon="book.fill"
          title={t('Orações')}
          description={t('Em português e em latim, com busca')}
          href="/prayers"
        />
        <LinkRow
          icon="calendar"
          title={t('Novenas')}
          description={t('Nove dias de oração antes das grandes festas')}
          href="/novenas"
        />
        <LinkRow
          icon="calendar"
          title={t('Lembretes de novenas')}
          description={t('Escolha as novenas que quer rezar e saiba quando começam')}
          href="/novena-reminders"
        />
        <LinkRow
          icon="circle.grid.3x3.fill"
          title={t('Terços')}
          description={t('Mistérios, outros terços e o total que você rezou')}
          href="/rosaries"
        />
      </RowGroup>
    </Screen>
  );
}
