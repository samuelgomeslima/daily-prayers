import { ConfessionReminderCard } from '@/components/confession-reminder-card';
import { Screen } from '@/components/ui/screen';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { useLanguage } from '@/contexts/language-context';

export default function SacramentsScreen() {
  const { t } = useLanguage();
  return (
    <Screen title={t('Sacramentos')}>
      <ConfessionReminderCard />
      <RowGroup title={t('Confissão')}>
        <LinkRow
          icon="heart.fill"
          title={t('Minha confissão')}
          description={t('Exame de consciência, passo a passo e datas')}
          href="/confession"
        />
      </RowGroup>
      <RowGroup title={t('Missa')}>
        <LinkRow
          icon="building.columns.fill"
          title={t('Horários de missas e confissões')}
          description={t('Por bairro, em Belo Horizonte')}
          href="/mass-times"
        />
        <LinkRow
          icon="calendar"
          title={t('Minhas missas')}
          description={t('Os dias em que você foi à missa')}
          href="/mass"
        />
      </RowGroup>
    </Screen>
  );
}
