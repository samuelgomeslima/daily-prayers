import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { DayStrip } from '@/components/day-strip';
import { DevotionNotice } from '@/components/devotion-notice';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { HolySpiritSymbol } from '@/components/holy-spirit-symbol';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { bilingualPrayers, type BilingualPrayer } from '@/constants/bilingual-prayers';
import { spacing } from '@/constants/spacing';
import { Colors, Fonts } from '@/constants/theme';
import { useDevotion } from '@/contexts/devotion-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatDay } from '@/utils/life-plan';

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export default function PrayersScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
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
      <ThemedView style={styles.titleContainer}>
        <HolySpiritSymbol size={96} opacity={0.18} style={styles.titleSymbol} />
        <ThemedText type="title" style={[styles.title, { fontFamily: Fonts.rounded }]}>
          Orações
        </ThemedText>
        <ThemedText style={styles.lead}>
          Reze nas duas línguas tradicionais da Igreja e encontre rapidamente a oração que precisa.
        </ThemedText>
      </ThemedView>

      {isReady ? (
        <>
          <DevotionNotice />
          <ThemedView
            style={[styles.marksCard, { borderColor: `${palette.border}99` }]}
            lightColor={Colors.light.surface}
            darkColor={Colors.dark.surface}
          >
            <ThemedText type="subtitle" style={{ fontFamily: Fonts.serif }}>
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
          placeholderTextColor={
            colorScheme === 'dark' ? '#7C88C7' : '#7B82B6'
          }
          selectionColor={colorScheme === 'dark' ? Colors.dark.tint : Colors.light.tint}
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
                    style={[styles.prayerTitle, { fontFamily: Fonts.serif }]}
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
      <Modal
        animationType="slide"
        visible={selectedPrayer !== null}
        transparent
        onRequestClose={() => setSelectedPrayer(null)}
      >
        <View style={styles.modalOverlay}>
          <ThemedView
            style={styles.modalContainer}
            lightColor={Colors.light.surface}
            darkColor={Colors.dark.surface}
          >
            <View style={styles.modalHeader}>
              <ThemedText
                type="subtitle"
                style={[styles.modalTitle, { fontFamily: Fonts.serif }]}
              >
                {selectedPrayer?.title}
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fechar oração"
                onPress={() => setSelectedPrayer(null)}
                style={({ pressed }) => [
                  styles.iconButton,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <IconSymbol
                  name="xmark.circle.fill"
                  size={24}
                  color={palette.tint}
                />
              </Pressable>
            </View>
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
                        modalLanguage === language ? palette.tint : 'transparent',
                      borderColor:
                        modalLanguage === language
                          ? palette.tint
                          : `${palette.border}80`,
                    },
                    pressed && styles.languageToggleButtonPressed,
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.languageToggleText,
                      {
                        color:
                          modalLanguage === language ? palette.surface : palette.text,
                      },
                    ]}
                  >
                    {language === 'portuguese' ? 'Português' : 'Latim'}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
            <ScrollView style={styles.modalScroll} contentContainerStyle={styles.modalContent}>
              <ThemedText style={styles.prayerText}>
                {modalLanguage === 'portuguese'
                  ? selectedPrayer?.portuguese
                  : selectedPrayer?.latin}
              </ThemedText>
            </ScrollView>
            {selectedPrayer && isReady ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => void setPrayer(day, selectedPrayer.id, !isSelectedPrayed)}
                style={({ pressed }) => [
                  styles.markButton,
                  { borderColor: palette.tint },
                  !isSelectedPrayed && { backgroundColor: palette.tint },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <ThemedText
                  style={[
                    styles.markButtonLabel,
                    { color: isSelectedPrayed ? palette.tint : '#ffffff' },
                  ]}
                >
                  {isSelectedPrayed ? 'Desmarcar' : 'Marcar como rezada'}
                  {day === today ? '' : ` em ${formatDay(day)}`}
                </ThemedText>
              </Pressable>
            ) : null}
          </ThemedView>
        </View>
      </Modal>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    gap: spacing.md,
    marginBottom: spacing.xl,
    position: 'relative',
    overflow: 'hidden',
  },
  titleSymbol: {
    position: 'absolute',
    right: -20,
    top: -16,
  },
  title: {
    fontFamily: Fonts.rounded,
  },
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
  markButton: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  markButtonLabel: {
    fontWeight: '600',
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
    fontSize: 16,
    lineHeight: 24,
    fontFamily: Fonts.serif,
  },
  languageToggleContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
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
    fontFamily: Fonts.rounded,
    fontSize: 14,
  },
  iconButton: {
    padding: spacing.sm,
    borderRadius: 999,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  modalContainer: {
    borderRadius: 24,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 32,
    elevation: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    flex: 1,
  },
  modalScroll: {
    flexShrink: 1,
  },
  modalContent: {
    paddingBottom: spacing.lg,
  },
});
