import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Card, ConfessionExamView } from '@/components/confession-exam-view';
import { ConfessionHistoryView } from '@/components/confession-history-view';
import { ThemedText } from '@/components/themed-text';
import { bilingualPrayers } from '@/constants/bilingual-prayers';
import { CONFESSION_STEPS } from '@/constants/confession-exam';
import { Fonts } from '@/constants/theme';
import { useConfessionExam } from '@/hooks/use-confession-exam';
import { useConfessions } from '@/hooks/use-confessions';
import { useThemeColor } from '@/hooks/use-theme-color';

const TABS = [
  { id: 'exam', label: 'Exame' },
  { id: 'steps', label: 'Como fazer' },
  { id: 'history', label: 'Datas' },
] as const;

const CONTRITION = bilingualPrayers.find((prayer) => prayer.id === 'ato-de-contricao');

export default function ConfessionScreen() {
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
            <ThemedText style={[styles.tabLabel, tab === id && styles.tabLabelActive]}>{label}</ThemedText>
          </Pressable>
        ))}
      </View>

      {tab === 'exam' ? <ConfessionExamView exam={exam} /> : null}

      {tab === 'steps' ? (
        <>
          <Card title="Passo a passo">
            {CONFESSION_STEPS.map((step, index) => (
              <View key={step.title}>
                <ThemedText type="defaultSemiBold">
                  {index + 1}. {step.title}
                </ThemedText>
                <ThemedText>{step.text}</ThemedText>
              </View>
            ))}
          </Card>
          {CONTRITION ? (
            <Card title={CONTRITION.title}>
              <ThemedText style={styles.prayer}>{CONTRITION.portuguese}</ThemedText>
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
  tabLabelActive: { color: '#ffffff' },
  prayer: { lineHeight: 26, fontFamily: Fonts.serif },
});
