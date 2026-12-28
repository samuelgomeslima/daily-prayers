import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { addDays, formatDay, fromDayKey, WEEKDAY_LETTERS } from '@/utils/life-plan';

type DayStripProps = {
  today: string;
  selected: string;
  onSelect: (day: string) => void;
  /** Days that get a dot. */
  isMarked: (day: string) => boolean;
};

/** The last seven days, to see the recent rhythm and to mark something forgotten. */
export function DayStrip({ today, selected, onSelect, isMarked }: DayStripProps) {
  const accentColor = useThemeColor({}, 'tint');
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6));

  return (
    <View style={styles.strip}>
      {days.map((day) => {
        const date = fromDayKey(day);
        const isSelected = day === selected;
        const marked = isMarked(day);
        const label = `${day === today ? 'Hoje, ' : ''}${formatDay(day)}${marked ? ', com marcações' : ''}`;

        return (
          <Pressable
            key={day}
            accessibilityRole="button"
            accessibilityLabel={label}
            aria-selected={isSelected}
            onPress={() => onSelect(day)}
            style={StyleSheet.flatten([
              styles.day,
              isSelected && { backgroundColor: accentColor },
            ])}>
            <ThemedText style={[styles.letter, isSelected && styles.selectedText]}>
              {WEEKDAY_LETTERS[date.getDay()]}
            </ThemedText>
            <ThemedText style={[styles.number, isSelected && styles.selectedText]}>
              {date.getDate()}
            </ThemedText>
            <View
              style={[
                styles.dot,
                marked && { backgroundColor: isSelected ? '#ffffff' : accentColor },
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
    opacity: 0.75,
  },
  number: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
  },
  selectedText: {
    color: '#ffffff',
    opacity: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
});
