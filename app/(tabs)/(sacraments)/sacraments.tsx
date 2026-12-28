import { ConfessionReminderCard } from '@/components/confession-reminder-card';
import { Screen } from '@/components/ui/screen';
import { LinkRow, RowGroup } from '@/components/ui/link-row';

export default function SacramentsScreen() {
  return (
    <Screen title="Sacramentos">
      <ConfessionReminderCard />
      <RowGroup title="Confissão">
        <LinkRow
          icon="heart.fill"
          title="Minha confissão"
          description="Exame de consciência, passo a passo e datas"
          href="/confession"
        />
      </RowGroup>
      <RowGroup title="Missa">
        <LinkRow
          icon="building.columns.fill"
          title="Horários de missas e confissões"
          description="Por bairro, em Belo Horizonte"
          href="/mass-times"
        />
        <LinkRow
          icon="calendar"
          title="Minhas missas"
          description="Os dias em que você foi à missa"
          href="/mass"
        />
      </RowGroup>
    </Screen>
  );
}
