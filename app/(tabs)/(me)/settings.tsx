import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ReminderSettings } from '@/components/reminder-settings';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { RowGroup } from '@/components/ui/link-row';
import { spacing } from '@/constants/spacing';
import { useAiConsent } from '@/contexts/ai-consent-context';
import { type ThemePreference, useThemeSettings } from '@/contexts/theme-context';
import { usePalette } from '@/hooks/use-palette';

const THEMES: { value: ThemePreference; label: string; description?: string }[] = [
  {
    value: 'system',
    label: 'Igual ao aparelho',
    description: 'Muda junto com o modo claro ou escuro do sistema.',
  },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
];

export default function SettingsScreen() {
  const { preference, setPreference, isLoading } = useThemeSettings();
  const { hasConsent, withdraw } = useAiConsent();
  const palette = usePalette();

  return (
    <ParallaxScrollView>
      <RowGroup title="Aparência">
        {THEMES.map(({ value, label, description }) => {
          const isSelected = value === preference;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              aria-checked={isSelected}
              disabled={isLoading}
              onPress={() => setPreference(value)}
              style={styles.row}>
              <View style={styles.text}>
                <ThemedText style={styles.label}>{label}</ThemedText>
                {description ? (
                  <ThemedText tone="textMuted" style={styles.description}>
                    {description}
                  </ThemedText>
                ) : null}
              </View>
              <MaterialIcons
                name={isSelected ? 'radio-button-checked' : 'radio-button-unchecked'}
                size={24}
                color={isSelected ? palette.tint : palette.textMuted}
              />
            </Pressable>
          );
        })}
      </RowGroup>
      <ThemedText tone="textMuted" style={styles.description}>
        A cor principal acompanha o tempo litúrgico e muda sozinha.
      </ThemedText>
      <ReminderSettings />
      {hasConsent ? (
        <>
          <ThemedText type="subtitle" accessibilityRole="header">
            Inteligência artificial
          </ThemedText>
          <ThemedText style={styles.description}>
            Você permitiu, neste aparelho, que o app envie seus pedidos à IA da Groq.
          </ThemedText>
          <Button variant="outline" label="Retirar a permissão" onPress={withdraw} />
        </>
      ) : null}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  text: { flex: 1, gap: 1 },
  label: { fontWeight: '600', lineHeight: 22 },
  description: { fontSize: 14, lineHeight: 20 },
});
