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
import { findPrayer, type Prayer, PRAYER_THEMES, prayersIn } from '@/constants/prayers';
import { spacing } from '@/constants/spacing';
import { Colors, Fonts } from '@/constants/theme';
import { useDevotion } from '@/contexts/devotion-context';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { formatDay } from '@/utils/languages';

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export default function PrayersScreen() {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPrayer, setSelectedPrayer] = useState<Prayer | null>(null);
  const [modalLanguage, setModalLanguage] = useState<'own' | 'latin'>('own');
  const { isReady, today, prayersByDay, setPrayer } = useDevotion();
  // Null follows today, also when the day turns with the app open.
  const [pastDay, setPastDay] = useState<string | null>(null);
  const day = pastDay ?? today;
  // The days of the novenas are marked among the prayers, but on their own screen.
  const prayedOn = (other: string) =>
    (prayersByDay[other] ?? []).filter((id) => findPrayer(id, language));
  const prayedIds = prayedOn(day);
  const isSelectedPrayed = selectedPrayer !== null && prayedIds.includes(selectedPrayer.id);

  const handleSelectPrayer = (prayer: Prayer) => {
    setSelectedPrayer(prayer);
    setModalLanguage('own');
  };

  const prayers = prayersIn(language);
  const filteredPrayers = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery.trim());

    if (!normalizedQuery) {
      return prayers;
    }

    return prayers.filter((prayer) => {
      const combinedText = `${prayer.title}\n${prayer.text}\n${prayer.latin ?? ''}`;
      return normalizeText(combinedText).includes(normalizedQuery);
    });
  }, [prayers, searchQuery]);
  const groups = PRAYER_THEMES.map((theme) => ({
    ...theme,
    prayers: filteredPrayers.filter((prayer) => prayer.theme === theme.id),
  })).filter((group) => group.prayers.length > 0);

  return (
    <ParallaxScrollView>
      <ThemedText tone="textMuted" style={styles.lead}>{t('Reze em português ou em latim e marque o que rezou.')}</ThemedText>

      {isReady ? (
        <>
          <DevotionNotice />
          <ThemedView
            style={[styles.marksCard, { borderColor: `${palette.border}99` }]}
            lightColor={Colors.light.surface}
            darkColor={Colors.dark.surface}
          >
            <ThemedText type="subtitle">{t('Minhas orações')}</ThemedText>
            <DayStrip
              today={today}
              selected={day}
              onSelect={(next) => setPastDay(next === today ? null : next)}
              isMarked={(other) => prayedOn(other).length > 0}
            />
            <ThemedText style={styles.marksSummary}>
              {day === today ? t('Hoje') : formatDay(day, language)}:{' '}
              {prayedIds.length === 0
                ? t('nenhuma oração marcada. Toque no círculo ao lado de uma oração.')
                : prayedIds.length === 1
                  ? t('1 oração marcada.')
                  : t('{count} orações marcadas.', { count: prayedIds.length })}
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
          placeholder={t('Busque por título ou trecho')}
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
          accessibilityLabel={t('Buscar orações')}
        />
      </ThemedView>

      {filteredPrayers.length === 0 ? (
        <ThemedView
          style={styles.emptyState}
          lightColor={Colors.light.surface}
          darkColor={Colors.dark.surface}
        >
          <ThemedText style={styles.emptyStateText}>{t('Nenhuma oração encontrada. Ajuste sua busca e tente novamente.')}</ThemedText>
        </ThemedView>
      ) : (
        <View style={styles.groups}>
          {groups.map((group) => (
            <View key={group.id} style={styles.prayerList}>
              <ThemedText type="subtitle" accessibilityRole="header">
                {t(group.title)}
              </ThemedText>
              {group.prayers.map((prayer) => {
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
                      accessibilityLabel={t('Rezei {title}', { title: prayer.title })}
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
                      accessibilityLabel={t('Visualizar a oração {title}', { title: prayer.title })}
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
          ))}
        </View>
      )}
      <ReadingSheet
        visible={selectedPrayer !== null}
        title={selectedPrayer?.title ?? ''}
        closeLabel={t('Fechar oração')}
        onClose={() => setSelectedPrayer(null)}
        header={
          selectedPrayer?.latin ? (
            <View style={styles.languageToggleContainer}>
              {(['own', 'latin'] as const).map((option) => (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  accessibilityLabel={option === 'own' ? t('Ler oração em português') : t('Ler oração em latim')}
                  onPress={() => setModalLanguage(option)}
                  style={({ pressed }) => [
                    styles.languageToggleButton,
                    {
                      backgroundColor:
                        modalLanguage === option ? palette.headerSelected : 'transparent',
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
                          modalLanguage === option ? palette.onHeaderSelected : palette.onHeader,
                      },
                    ]}
                  >
                    {option === 'own' ? t('Português') : t('Latim')}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          ) : null
        }
        footer={
          selectedPrayer && isReady ? (
            <Button
              size="large"
              variant={isSelectedPrayed ? 'outline' : 'filled'}
              label={
                day === today
                  ? isSelectedPrayed
                    ? t('Desmarcar')
                    : t('Marcar como rezada')
                  : isSelectedPrayed
                    ? t('Desmarcar em {day}', { day: formatDay(day, language) })
                    : t('Marcar como rezada em {day}', { day: formatDay(day, language) })
              }
              onPress={() => void setPrayer(day, selectedPrayer.id, !isSelectedPrayed)}
            />
          ) : null
        }>
        <ScrollView contentContainerStyle={styles.modalContent}>
          <ThemedText style={styles.prayerText}>
            {modalLanguage === 'own' ? selectedPrayer?.text : selectedPrayer?.latin}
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
  groups: {
    gap: spacing.xxl,
    marginTop: spacing.xs,
  },
  prayerList: {
    gap: spacing.md,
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
