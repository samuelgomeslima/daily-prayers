import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useLanguage } from '@/contexts/language-context';
import { usePalette } from '@/hooks/use-palette';
import { formatDay, WEEKDAY_LETTERS } from '@/utils/languages';
import { addDays, fromDayKey } from '@/utils/life-plan';

type DayStripProps = {
  today: string;
  selected: string;
  onSelect: (day: string) => void;
  /** Days that get a dot. */
  isMarked: (day: string) => boolean;
  /** Over the coloured band of the main screens. */
  onHeader?: boolean;
};

/** The last seven days, to see the recent rhythm and to mark something forgotten. */
export function DayStrip({ today, selected, onSelect, isMarked, onHeader }: DayStripProps) {
  const { language, t } = useLanguage();
  const palette = usePalette();
  const colors = onHeader
    ? {
        letter: palette.onHeaderMuted,
        number: palette.onHeader,
        dot: palette.onHeader,
        selected: palette.headerSelected,
        onSelected: palette.onHeaderSelected,
      }
    : {
        letter: palette.textMuted,
        number: palette.text,
        dot: palette.tint,
        selected: palette.tint,
        onSelected: palette.onTint,
      };
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6));

  return (
    <View style={styles.strip}>
      {days.map((day) => {
        const date = fromDayKey(day);
        const isSelected = day === selected;
        const marked = isMarked(day);
        const label = [
          day === today && t('Hoje'),
          formatDay(day, language),
          marked && t('com marcações'),
        ]
          .filter(Boolean)
          .join(', ');

        return (
          <Pressable
            key={day}
            accessibilityRole="button"
            accessibilityLabel={label}
            aria-selected={isSelected}
            onPress={() => onSelect(day)}
            style={StyleSheet.flatten([
              styles.day,
              isSelected && { backgroundColor: colors.selected },
            ])}>
            <ThemedText style={[styles.letter, { color: isSelected ? colors.onSelected : colors.letter }]}>
              {WEEKDAY_LETTERS[language][date.getDay()]}
            </ThemedText>
            <ThemedText style={[styles.number, { color: isSelected ? colors.onSelected : colors.number }]}>
              {date.getDate()}
            </ThemedText>
            <View
              style={[
                styles.dot,
                marked && { backgroundColor: isSelected ? colors.onSelected : colors.dot },
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    gap: 4,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 8,
  },
  letter: {
    fontSize: 12,
    lineHeight: 16,
  },
  number: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '800',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
});
