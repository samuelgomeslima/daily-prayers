import React from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { HolySpiritSymbol } from '@/components/holy-spirit-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemePreference, useThemeSettings } from '@/contexts/theme-context';
import { usePalette } from '@/hooks/use-palette';
import { useThemeColor } from '@/hooks/use-theme-color';

type OptionButtonProps = {
  label: string;
  description?: string;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
  accentColor: string;
  mutedColor: string;
};

function OptionButton({
  label,
  description,
  selected,
  disabled,
  onPress,
  accentColor,
  mutedColor,
}: OptionButtonProps) {
  const surfaceMuted = useThemeColor({}, 'surfaceMuted');
  const borderColor = useThemeColor({}, 'border');
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.optionButton,
        {
          borderColor,
          backgroundColor: selected ? `${accentColor}1A` : surfaceMuted,
        },
        pressed && !disabled && { opacity: 0.85 },
        disabled && { opacity: 0.6 },
      ]}
    >
      <View style={styles.optionContent}>
        <ThemedText style={styles.optionLabel}>{label}</ThemedText>
        {description ? (
          <ThemedText style={[styles.optionDescription, { color: mutedColor }]}> 
            {description}
          </ThemedText>
        ) : null}
      </View>
      {selected ? (
        <IconSymbol name="checkmark.circle.fill" size={24} color={accentColor} />
      ) : null}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { preference: themePreference, setPreference: setThemePreference, isLoading: isThemeLoading } =
    useThemeSettings();
  const palette = usePalette();
  const mutedText = useThemeColor({}, 'textMuted');

  const themeOptions: { value: ThemePreference; label: string; description: string }[] = [
    {
      value: 'system',
      label: 'Tema do sistema',
      description: 'Usa automaticamente o tema configurado no seu dispositivo.',
    },
    {
      value: 'light',
      label: 'Tema claro',
      description: 'Fundo claro com contrastes suaves para leitura durante o dia.',
    },
    {
      value: 'dark',
      label: 'Tema escuro',
      description: 'Visual noturno com menor brilho e tons profundos.',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ThemedView style={styles.container}>
        <HolySpiritSymbol size={240} opacity={0.1} style={styles.symbolTop} pointerEvents="none" />
        <HolySpiritSymbol size={200} opacity={0.08} style={styles.symbolBottom} pointerEvents="none" />
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <ThemedText type="title" style={styles.heading}>
            Configurações
          </ThemedText>
          <ThemedText style={[styles.intro, { color: mutedText }]}>Escolha a aparência do aplicativo.</ThemedText>

          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Tema do aplicativo
            </ThemedText>
            <ThemedText style={[styles.sectionDescription, { color: mutedText }]}>
              Escolha seguir o tema do sistema ou defina manualmente o visual do app.
            </ThemedText>
            {themeOptions.map((option) => (
              <OptionButton
                key={`theme-${option.value}`}
                label={option.label}
                description={option.description}
                selected={themePreference === option.value}
                onPress={() => setThemePreference(option.value)}
                disabled={isThemeLoading}
                accentColor={palette.tint}
                mutedColor={mutedText}
              />
            ))}
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  content: {
    padding: 24,
    paddingBottom: 48,
    gap: 24,
  },
  heading: {
    marginBottom: 8,
  },
  intro: {
    fontSize: 16,
    lineHeight: 24,
    color: '#6B7280',
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 16,
    lineHeight: 22,
  },
  optionButton: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 1,
  },
  optionContent: {
    flex: 1,
    gap: 4,
  },
  optionLabel: {
    fontSize: 16,
    flex: 1,
  },
  optionDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  symbolTop: {
    position: 'absolute',
    top: -60,
    right: -50,
  },
  symbolBottom: {
    position: 'absolute',
    bottom: -80,
    left: -30,
    transform: [{ scaleX: -1 }],
  },
});
