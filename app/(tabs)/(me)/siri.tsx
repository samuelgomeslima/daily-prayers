import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { ROSARY_COUNTERS } from '@/constants/rosary-sequences';
import { spacing } from '@/constants/spacing';
import { useAuth } from '@/contexts/auth-context';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { useSiriKey } from '@/hooks/use-siri-key';
import { comparePractices } from '@/utils/life-plan';
import { chapletOfPractice } from '@/utils/rosary-counters';
import { siriLink, type SiriTarget } from '@/utils/siri-link';

/** Opens the editor of the Shortcuts app of Apple with a new shortcut. */
const NEW_SHORTCUT_URL = 'shortcuts://create-shortcut';

const STEPS = [
  'Abaixo, copie o link do que você quer registrar.',
  'No app Atalhos, crie um atalho e adicione a ação “Obter Conteúdo do URL”. Cole o link no campo URL.',
  'Adicione a ação “Mostrar Conteúdo”, que em iPhones mais antigos se chama “Mostrar Resultado”. É ela que faz a Siri responder.',
  'Dê ao atalho o nome que você vai falar, como “Registrar terço”.',
  'Toque em ▶ para testar. O teste já registra de verdade. Se o iPhone pedir, permita a conexão.',
];

/** How to make the shortcuts with which Siri records chaplets and practices. */
export default function SiriScreen() {
  const { t } = useLanguage();
  const { user, isInitializing } = useAuth();
  const { key, hasError, isBusy, reload, create, remove } = useSiriKey();

  return (
    <ParallaxScrollView>
      <ThemedText style={styles.text}>{t('Diga “E aí Siri, registrar terço” e o app marca para você. Funciona no iPhone, no iPad e no Apple Watch, com o app Atalhos, da Apple. Você monta um atalho para cada coisa que quer falar, uma vez só.')}</ThemedText>

      {!user ? (
        isInitializing ? null : (
          <SignInPrompt text={t('Entre na sua conta para usar a Siri.')} />
        )
      ) : key ? (
        <>
          <Steps />
          <SiriLinks siriKey={key} />
          <View style={styles.section}>
            <ThemedText type="subtitle" accessibilityRole="header">{t('Desativar')}</ThemedText>
            <ThemedText style={styles.text}>{t('Não compartilhe os links: com um deles, outra pessoa pode registrar na sua conta e ver o seu plano de vida. Ao desativar, todos os atalhos param de funcionar.')}</ThemedText>
            <Button
              variant="outline"
              label={t('Desativar a Siri')}
              onPress={() => {
                if (!isBusy) {
                  void remove();
                }
              }}
            />
          </View>
        </>
      ) : key === null ? (
        <Button
          label={t('Ativar a Siri')}
          onPress={() => {
            if (!isBusy) {
              void create();
            }
          }}
        />
      ) : null}

      {user && hasError ? (
        <View style={styles.section}>
          <ThemedText accessibilityRole="alert" tone="danger" style={styles.text}>{t('Não foi possível falar com o servidor. Verifique sua internet e tente novamente.')}</ThemedText>
          {key === undefined ? (
            <Button variant="outline" label={t('Tentar de novo')} onPress={() => void reload()} />
          ) : null}
        </View>
      ) : null}
    </ParallaxScrollView>
  );
}

function Steps() {
  const { t } = useLanguage();
  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" accessibilityRole="header">{t('Como montar um atalho')}</ThemedText>
      {STEPS.map((step, index) => (
        <ThemedText key={step} style={styles.text}>
          {index + 1}. {t(step)}
        </ThemedText>
      ))}
      <Button
        variant="outline"
        label={t('Abrir o app Atalhos')}
        onPress={() => void Linking.openURL(NEW_SHORTCUT_URL).catch(() => undefined)}
      />
    </View>
  );
}

function SiriLinks({ siriKey }: { siriKey: string }) {
  const { language, t } = useLanguage();
  const { practices } = useDevotion();
  const [copy, setCopy] = useState<{ id: string; link: string; isDone: boolean } | null>(null);

  // The chaplets of the plan are marked by the first group, whichever practice they belong to.
  const others = [...practices]
    .sort(comparePractices)
    .filter(({ title, tracker }) => tracker || !chapletOfPractice(title));

  const row = (id: string, name: string, target: SiriTarget) => {
    const link = siriLink(siriKey, target, language);

    const copyLink = async () => {
      if (!link) {
        return;
      }

      try {
        await navigator.clipboard.writeText(link);
        setCopy({ id, link, isDone: true });
      } catch {
        setCopy({ id, link, isDone: false });
      }
    };

    const isCopied = copy?.id === id && copy.isDone;

    return (
      <View key={id} style={styles.item}>
        <View style={styles.row}>
          <ThemedText style={styles.name}>{name}</ThemedText>
          <Button
            variant="outline"
            label={isCopied ? t('Copiado') : t('Copiar link')}
            accessibilityLabel={t('Copiar o link: {name}', { name })}
            onPress={() => void copyLink()}
          />
        </View>
        {copy?.id === id && !copy.isDone ? (
          <>
            <ThemedText accessibilityRole="alert" style={styles.small}>{t('Não foi possível copiar. Selecione o link abaixo.')}</ThemedText>
            <ThemedText selectable style={styles.small}>
              {copy.link}
            </ThemedText>
          </>
        ) : null}
      </View>
    );
  };

  return (
    <>
      <RowGroup title={t('Terços')}>
        {ROSARY_COUNTERS.map(({ id, name }) => row(id, t(name), { chaplet: id }))}
      </RowGroup>
      <ThemedText tone="textMuted" style={styles.small}>{t('Se o terço estiver no plano de hoje, a prática é marcada junto, e ele conta uma vez só.')}</ThemedText>
      <RowGroup title={t('Práticas do plano de vida')}>
        {others.map(({ id, title }) => row(id, title, { practice: id }))}
        <LinkRow
          title={t('Abrir o plano de vida')}
          description={t('Para registrar a oração da manhã, a da noite ou outra prática, inclua-a no plano.')}
          href="/life-plan"
          leavesArea
        />
      </RowGroup>
    </>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  text: { lineHeight: 24 },
  item: { gap: spacing.sm, paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { flex: 1, fontWeight: '600', lineHeight: 22 },
  small: { fontSize: 14, lineHeight: 20 },
});
