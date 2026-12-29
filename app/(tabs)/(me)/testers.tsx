import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { ANDROID_TEST } from '@/constants/android-test';
import { useLanguage } from '@/contexts/language-context';

const { groupUrl, optInUrl } = ANDROID_TEST;

const THINGS_TO_TRY = [
  'Rezar um terço e acompanhar os mistérios.',
  'Montar o plano de vida e marcar o que cumpriu no dia.',
  'Procurar um horário de missa ou de confissão em Belo Horizonte.',
  'Fazer uma pergunta em Doutrina.',
  'Escrever uma anotação.',
];

/** The page of the invitation, which goes out by link. It must open for anyone, without an account. */
export default function TestersScreen() {
  const { t } = useLanguage();
  return (
    <ParallaxScrollView>
      <ThemedText type="subtitle" accessibilityRole="header">{t('Ajude a levar o Santificai-vos ao Google Play')}</ThemedText>
      <ThemedText style={styles.text}>{t('Antes de publicar um aplicativo, o Google pede que pelo menos 12 pessoas o testem por 14 dias seguidos. É de graça, e você só precisa de um celular Android e de uma conta Google.')}</ThemedText>

      {groupUrl ? (
        <Steps groupUrl={groupUrl} />
      ) : (
        <ThemedText style={styles.text}>{t('As inscrições ainda não abriram. Volte a esta página em alguns dias.')}</ThemedText>
      )}

      <Section title={t('O que experimentar')}>
        <ThemedText style={styles.text}>{t('Use o app como usaria no dia a dia, um pouco em cada dia. Algumas ideias:')}</ThemedText>
        {THINGS_TO_TRY.map((text) => (
          <ThemedText key={text} style={styles.text}>
            • {t(text)}
          </ThemedText>
        ))}
      </Section>

      <Section title={t('Como contar o que achou')}>
        <ThemedText style={styles.text}>{t('Na página do app no Google Play, escreva um comentário para o desenvolvedor. Durante o teste, ele é privado e não aparece para o público. Diga o que não funcionou, o que ficou confuso e o que fez falta.')}</ThemedText>
      </Section>

      <Section title={t('Seu e-mail')}>
        <ThemedText style={styles.text}>{t('O grupo de testadores fica no Google. O responsável pelo app vê o seu e-mail nele e o usa só para o teste. Você pode sair do grupo quando quiser.')}</ThemedText>
      </Section>
    </ParallaxScrollView>
  );
}

function Steps({ groupUrl }: { groupUrl: `https://${string}` }) {
  const { t } = useLanguage();
  return (
    <>
      <RowGroup title={t('Como participar')}>
        <LinkRow
          title={t('1. Entre no grupo de testadores')}
          description={t('Use a mesma conta Google do seu celular Android')}
          url={groupUrl}
        />
        {optInUrl ? (
          <LinkRow
            title={t('2. Aceite o convite e instale o app')}
            description={t('Abra no celular, com a mesma conta, e toque em participar do teste')}
            url={optInUrl}
          />
        ) : null}
      </RowGroup>
      <ThemedText style={styles.text}>
        {optInUrl
          ? t('Depois, continue no teste por pelo menos 14 dias seguidos. Se você sair do teste antes, a sua contagem recomeça.')
          : t('O app ainda não está pronto para instalar. Quem entrar no grupo recebe por ele o aviso, com o link, quando o teste começar.')}
      </ThemedText>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" accessibilityRole="header">
        {title}
      </ThemedText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  text: { lineHeight: 24 },
});
