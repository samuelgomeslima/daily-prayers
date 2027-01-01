import { Platform } from 'react-native';

import { Screen } from '@/components/ui/screen';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { ANDROID_TEST } from '@/constants/android-test';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';

export default function MeScreen() {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <Screen title={t('Meu espaço')}>
      <RowGroup>
        <LinkRow
          icon="person.crop.circle.fill"
          title={t('Minha conta')}
          description={user?.email ?? t('Entre para salvar o que você marca e anota')}
          href="/account"
        />
        <LinkRow
          icon="square.and.pencil"
          title={t('Anotações')}
          description={t('Inspirações, intenções e lembretes')}
          href="/notes"
        />
        <LinkRow
          icon="calendar"
          title={t('Retrospectiva do mês')}
          description={t('Suas orações, terços e missas em poucas linhas')}
          href="/month-review"
        />
        <LinkRow
          icon="gearshape.fill"
          title={t('Configurações')}
          description={t('Idioma, tema claro ou escuro e lembretes')}
          href="/settings"
        />
        <LinkRow
          icon="info.circle.fill"
          title={t('Privacidade')}
          description={t('Que dados o app guarda e como apagá-los')}
          href="/privacy"
        />
        {Platform.OS === 'web' ? (
          <LinkRow
            icon="play.circle.fill"
            title={t('Como usar')}
            description={t('Um vídeo curto para ver, baixar e enviar')}
            href="/how-to-use"
          />
        ) : null}
        {Platform.OS === 'web' && ANDROID_TEST.groupUrl ? (
          <LinkRow
            icon="heart.fill"
            title={t('Teste o Santificai-vos no Android')}
            description={t('Ajude o app a chegar ao Google Play')}
            href="/testers"
          />
        ) : null}
      </RowGroup>
    </Screen>
  );
}
