import { Screen } from '@/components/ui/screen';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { getTodayMysterySet, ROSARY_MYSTERY_SETS } from '@/constants/rosary';
import { useDevotion } from '@/contexts/devotion-context';

export default function PrayScreen() {
  // The page is built ahead of the visit, so the mysteries of the day come after the first render.
  const { isReady } = useDevotion();
  const mysteries = isReady ? getTodayMysterySet(ROSARY_MYSTERY_SETS) : undefined;

  return (
    <Screen title="Rezar">
      <RowGroup title="Terço de hoje">
        <LinkRow
          icon="sparkles"
          title={mysteries?.title ?? 'Santo Terço'}
          description="Abrir o contador com as meditações"
          href={{ pathname: '/rosaries', params: { open: 'today' } }}
        />
      </RowGroup>
      <RowGroup title="Todas as orações">
        <LinkRow
          icon="book.fill"
          title="Orações"
          description="Em português e em latim, com busca"
          href="/prayers"
        />
        <LinkRow
          icon="circle.grid.3x3.fill"
          title="Terços"
          description="Mistérios, outros terços e o total que você rezou"
          href="/rosaries"
        />
      </RowGroup>
    </Screen>
  );
}
