import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { DayStrip } from '@/components/day-strip';
import { DevotionNotice } from '@/components/devotion-notice';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ReadingSheet } from '@/components/ui/reading-sheet';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { bilingualPrayers, type BilingualPrayer } from '@/constants/bilingual-prayers';
import { spacing } from '@/constants/spacing';
import { Colors, Fonts } from '@/constants/theme';
import { useDevotion } from '@/contexts/devotion-context';
import { usePalette } from '@/hooks/use-palette';
import { formatDay } from '@/utils/life-plan';

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export default function PrayersScreen() {
  const palette = usePalette();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPrayer, setSelectedPrayer] = useState<BilingualPrayer | null>(null);
  const [modalLanguage, setModalLanguage] = useState<'portuguese' | 'latin'>('portuguese');
  const { isReady, today, prayersByDay, setPrayer } = useDevotion();
  // Null follows today, also when the day turns with the app open.
  const [pastDay, setPastDay] = useState<string | null>(null);
  const day = pastDay ?? today;
  const prayedIds = prayersByDay[day] ?? [];
  const isSelectedPrayed = selectedPrayer !== null && prayedIds.includes(selectedPrayer.id);

  const handleSelectPrayer = (prayer: BilingualPrayer) => {
    setSelectedPrayer(prayer);
    setModalLanguage('portuguese');
  };

  const filteredPrayers = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery.trim());

    if (!normalizedQuery) {
      return bilingualPrayers;
    }

    return bilingualPrayers.filter((prayer) => {
      const combinedText = `${prayer.title}\n${prayer.portuguese}\n${prayer.latin}`;
      return normalizeText(combinedText).includes(normalizedQuery);
    });
  }, [searchQuery]);

  return (
    <ParallaxScrollView>
      <ThemedText tone="textMuted" style={styles.lead}>
        Reze em português ou em latim e marque o que rezou.
      </ThemedText>

      {isReady ? (
        <>
          <DevotionNotice />
          <ThemedView
            style={[styles.marksCard, { borderColor: `${palette.border}99` }]}
            lightColor={Colors.light.surface}
            darkColor={Colors.dark.surface}
          >
            <ThemedText type="subtitle">
              Minhas orações
            </ThemedText>
            <DayStrip
              today={today}
              selected={day}
              onSelect={(next) => setPastDay(next === today ? null : next)}
              isMarked={(other) => (prayersByDay[other]?.length ?? 0) > 0}
            />
            <ThemedText style={styles.marksSummary}>
              {day === today ? 'Hoje' : formatDay(day)}:{' '}
              {prayedIds.length === 0
                ? 'nenhuma oração marcada. Toque no círculo ao lado de uma oração.'
                : prayedIds.length === 1
                  ? '1 oração marcada.'
                  : `${prayedIds.length} orações marcadas.`}
            </ThemedText>
          </ThemedView>
        </>
      ) : null}

      <ThemedView
        style={styles.searchContainer}
        lightColor={Colors.light.surface}
        darkColor={Colors.dark.surface}
      >
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Busque por título ou trecho"
          placeholderTextColor={palette.textMuted}
          selectionColor={palette.tint}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={[
            styles.searchInput,
            {
              color: palette.text,
            },
          ]}
          accessibilityLabel="Buscar orações"
        />
      </ThemedView>

      {filteredPrayers.length === 0 ? (
        <ThemedView
          style={styles.emptyState}
          lightColor={Colors.light.surface}
          darkColor={Colors.dark.surface}
        >
          <ThemedText style={styles.emptyStateText}>
            Nenhuma oração encontrada. Ajuste sua busca e tente novamente.
          </ThemedText>
        </ThemedView>
      ) : (
        <View style={styles.prayerList}>
          {filteredPrayers.map((prayer) => {
            const prayed = prayedIds.includes(prayer.id);

            return (
              <ThemedView
                key={prayer.id}
                style={[
                  styles.prayerCard,
                  {
                    borderColor: `${palette.border}99`,
                    shadowColor: `${palette.tint}1A`,
                  },
                ]}
                lightColor={Colors.light.surface}
                darkColor={Colors.dark.surface}
              >
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel={`Rezei ${prayer.title}`}
                  aria-checked={prayed}
                  disabled={!isReady}
                  onPress={() => void setPrayer(day, prayer.id, !prayed)}
                  style={styles.prayerCheck}
                >
                  <MaterialIcons
                    name={prayed ? 'check-circle' : 'radio-button-unchecked'}
                    size={26}
                    color={prayed ? palette.tint : palette.icon}
                  />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Visualizar a oração ${prayer.title}`}
                  onPress={() => handleSelectPrayer(prayer)}
                  style={({ pressed }) => [
                    styles.prayerPressable,
                    pressed && styles.prayerPressablePressed,
                  ]}
                >
                  <ThemedText
                    type="subtitle"
                    style={styles.prayerTitle}
                  >
                    {prayer.title}
                  </ThemedText>
                  <IconSymbol name="chevron.right" size={20} color={palette.tint} />
                </Pressable>
              </ThemedView>
            );
          })}
        </View>
      )}
      <ReadingSheet
        visible={selectedPrayer !== null}
        title={selectedPrayer?.title ?? ''}
        closeLabel="Fechar oração"
        onClose={() => setSelectedPrayer(null)}
        header={
          <View style={styles.languageToggleContainer}>
              {(['portuguese', 'latin'] as const).map((language) => (
                <Pressable
                  key={language}
                  accessibilityRole="button"
                  accessibilityLabel={`Ler oração em ${
                    language === 'portuguese' ? 'português' : 'latim'
                  }`}
                  onPress={() => setModalLanguage(language)}
                  style={({ pressed }) => [
                    styles.languageToggleButton,
                    {
                      backgroundColor:
                        modalLanguage === language ? palette.headerSelected : 'transparent',
                      borderColor: palette.headerSelected,
                    },
                    pressed && styles.languageToggleButtonPressed,
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.languageToggleText,
                      {
                        color:
                          modalLanguage === language ? palette.onHeaderSelected : palette.onHeader,
                      },
                    ]}
                  >
                    {language === 'portuguese' ? 'Português' : 'Latim'}
                  </ThemedText>
                </Pressable>
              ))}
          </View>
        }
        footer={
          selectedPrayer && isReady ? (
            <Button
              size="large"
              variant={isSelectedPrayed ? 'outline' : 'filled'}
              label={`${isSelectedPrayed ? 'Desmarcar' : 'Marcar como rezada'}${
                day === today ? '' : ` em ${formatDay(day)}`
              }`}
              onPress={() => void setPrayer(day, selectedPrayer.id, !isSelectedPrayed)}
            />
          ) : null
        }>
        <ScrollView contentContainerStyle={styles.modalContent}>
          <ThemedText style={styles.prayerText}>
            {modalLanguage === 'portuguese' ? selectedPrayer?.portuguese : selectedPrayer?.latin}
          </ThemedText>
        </ScrollView>
      </ReadingSheet>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  lead: {
    lineHeight: 22,
  },
  prayerList: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  prayerPressable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingRight: spacing.lg,
  },
  prayerCheck: {
    padding: spacing.lg,
  },
  marksCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.md,
  },
  marksSummary: {
    fontSize: 14,
    lineHeight: 20,
  },
  prayerPressablePressed: {
    transform: [{ scale: 0.99 }],
  },
  prayerCard: {
    borderWidth: 1,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 14,
    shadowOpacity: 0.07,
  },
  prayerTitle: {
    fontSize: 18,
    flex: 1,
  },
  prayerText: {
    fontSize: 22,
    lineHeight: 33,
    fontFamily: Fonts.prayer,
  },
  languageToggleContainer: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  languageToggleButton: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  languageToggleButtonPressed: {
    opacity: 0.8,
  },
  languageToggleText: {
    fontSize: 14,
  },
  searchContainer: {
    borderRadius: 16,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
  },
  searchInput: {
    fontSize: 16,
  },
  emptyState: {
    marginTop: spacing.xxl,
    padding: spacing.xl,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    textAlign: 'center',
    lineHeight: 22,
  },
  modalContent: {
    padding: spacing.xl,
  },
});
