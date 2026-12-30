import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ReminderSettings } from '@/components/reminder-settings';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { LinkRow, RowGroup } from '@/components/ui/link-row';
import { spacing } from '@/constants/spacing';
import { useAiConsent } from '@/contexts/ai-consent-context';
import { useLanguage } from '@/contexts/language-context';
import { type ThemePreference, useThemeSettings } from '@/contexts/theme-context';
import { usePalette } from '@/hooks/use-palette';
import { LANGUAGES } from '@/utils/languages';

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
  const { language, setLanguage, t } = useLanguage();
  const { preference, setPreference, isLoading } = useThemeSettings();
  const { hasConsent, withdraw } = useAiConsent();

  return (
    <ParallaxScrollView>
      <RowGroup title={t('Idioma')}>
        {LANGUAGES.map(({ value, name }) => (
          <Option
            key={value}
            label={name}
            isSelected={value === language}
            onPress={() => setLanguage(value)}
          />
        ))}
      </RowGroup>
      <RowGroup title={t('Aparência')}>
        {THEMES.map(({ value, label, description }) => (
            <Option
              key={value}
              label={t(label)}
              description={description && t(description)}
              isSelected={value === preference}
              disabled={isLoading}
              onPress={() => setPreference(value)}
            />
        ))}
      </RowGroup>
      <ThemedText tone="textMuted" style={styles.description}>{t('A cor principal acompanha o calendário litúrgico do Brasil e muda sozinha.')}</ThemedText>
      <ReminderSettings />
      {Platform.OS === 'android' ? null : (
        <RowGroup title={'Siri'}>
          <LinkRow
            title={t('Registrar pela Siri')}
            description={t('Marque terços e práticas falando com o iPhone')}
            href="/siri"
          />
        </RowGroup>
      )}
      {hasConsent ? (
        <>
          <ThemedText type="subtitle" accessibilityRole="header">{t('Inteligência artificial')}</ThemedText>
          <ThemedText style={styles.description}>{t('Você permitiu, neste aparelho, que o app envie seus pedidos à IA da Groq.')}</ThemedText>
          <Button variant="outline" label={t('Retirar a permissão')} onPress={withdraw} />
        </>
      ) : null}
    </ParallaxScrollView>
  );
}

type OptionProps = {
  label: string;
  description?: string;
  isSelected: boolean;
  disabled?: boolean;
  onPress: () => void;
};

/** One of the choices of a group, of which only one stays selected. */
function Option({ label, description, isSelected, disabled, onPress }: OptionProps) {
  const palette = usePalette();

  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={isSelected}
      disabled={disabled}
      onPress={onPress}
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
