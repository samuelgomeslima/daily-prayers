import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Card, ConfessionExamView } from '@/components/confession-exam-view';
import { ConfessionHistoryView } from '@/components/confession-history-view';
import { ThemedText } from '@/components/themed-text';
import { CONFESSION_STEPS } from '@/constants/confession-exam';
import { findPrayer } from '@/constants/prayers';
import { Fonts } from '@/constants/theme';
import { useLanguage } from '@/contexts/language-context';
import { useConfessionExam } from '@/hooks/use-confession-exam';
import { useConfessions } from '@/hooks/use-confessions';
import { useThemeColor } from '@/hooks/use-theme-color';

const TABS = [
  { id: 'exam', label: 'Exame' },
  { id: 'steps', label: 'Como fazer' },
  { id: 'history', label: 'Datas' },
] as const;

export default function ConfessionScreen() {
  const { language, t } = useLanguage();
  const contrition = findPrayer('ato-de-contricao', language);
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('exam');
  const exam = useConfessionExam();
  const confessions = useConfessions();
  const { reload } = confessions;
  const accentColor = useThemeColor({}, 'tint');
  const surfaceMuted = useThemeColor({}, 'surfaceMuted');

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return (
    <ScrollView
      key={tab}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets>
      <View accessibilityRole="tablist" style={[styles.tabs, { backgroundColor: surfaceMuted }]}>
        {TABS.map(({ id, label }) => (
          <Pressable
            key={id}
            accessibilityRole="tab"
            aria-selected={tab === id}
            onPress={() => setTab(id)}
            style={[styles.tab, tab === id && { backgroundColor: accentColor }]}>
            <ThemedText tone={tab === id ? 'onTint' : 'text'} style={styles.tabLabel}>{t(label)}</ThemedText>
          </Pressable>
        ))}
      </View>

      {tab === 'exam' ? <ConfessionExamView exam={exam} /> : null}

      {tab === 'steps' ? (
        <>
          <Card title={t('Passo a passo')}>
            {CONFESSION_STEPS.map((step, index) => (
              <View key={step.title}>
                <ThemedText type="defaultSemiBold">
                  {index + 1}. {t(step.title)}
                </ThemedText>
                <ThemedText>{t(step.text)}</ThemedText>
              </View>
            ))}
          </Card>
          {contrition ? (
            <Card title={contrition.title}>
              <ThemedText style={styles.prayer}>{contrition.text}</ThemedText>
            </Card>
          ) : null}
        </>
      ) : null}

      {tab === 'history' ? (
        <ConfessionHistoryView confessions={confessions} onRecorded={exam.clearIfConfessedOn} />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 20, paddingBottom: 56, gap: 16 },
  tabs: { flexDirection: 'row', borderRadius: 14, padding: 4 },
  tab: { flex: 1, borderRadius: 11, paddingVertical: 10, alignItems: 'center' },
  tabLabel: { fontWeight: '600', fontSize: 15 },
  prayer: { lineHeight: 26, fontFamily: Fonts.prayer },
});
