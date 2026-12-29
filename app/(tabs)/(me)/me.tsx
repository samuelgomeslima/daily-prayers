import { Screen } from '@/components/ui/screen';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { useAuth } from '@/contexts/auth-context';

export default function MeScreen() {
  const { user } = useAuth();

  return (
    <Screen title="Meu espaço">
      <RowGroup>
        <LinkRow
          icon="person.crop.circle.fill"
          title="Minha conta"
          description={user?.email ?? 'Entre para salvar o que você marca e anota'}
          href="/account"
        />
        <LinkRow
          icon="square.and.pencil"
          title="Anotações"
          description="Inspirações, intenções e lembretes"
          href="/notes"
        />
        <LinkRow
          icon="calendar"
          title="Retrospectiva do mês"
          description="Suas orações, terços e missas em poucas linhas"
          href="/month-review"
        />
        <LinkRow
          icon="gearshape.fill"
          title="Configurações"
          description="Tema claro ou escuro"
          href="/settings"
        />
        <LinkRow
          icon="info.circle.fill"
          title="Privacidade"
          description="Que dados o app guarda e como apagá-los"
          href="/privacy"
        />
      </RowGroup>
    </Screen>
  );
}
