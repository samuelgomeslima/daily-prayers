import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogoBadge } from '@/components/logo-badge';
import { ThemedText } from '@/components/themed-text';
import { CONTENT_WIDTH, spacing, WIDE_CONTENT_WIDTH } from '@/constants/spacing';
import { useIsWide } from '@/hooks/use-is-wide';
import { usePalette } from '@/hooks/use-palette';

type ScreenProps = {
  title: string;
  subtitle?: string;
  /** Beside the title in a wide window, below it on a phone. */
  accessory?: ReactNode;
  /** Uses the width of a computer, for a screen with columns. */
  fullWidth?: boolean;
  children: ReactNode;
};

/** The first screen of an area, with the title over the liturgical colour. */
export function Screen({ title, subtitle, accessory, fullWidth, children }: ScreenProps) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const isWide = useIsWide();
  const column = [styles.column, { maxWidth: fullWidth ? WIDE_CONTENT_WIDTH : CONTENT_WIDTH }];

  return (
    <ScrollView
      style={{ backgroundColor: palette.background }}
      contentContainerStyle={styles.scroll}>
      <View
        style={
          isWide
            ? styles.wideHeader
            : [styles.header, { backgroundColor: palette.header, paddingTop: insets.top + 20 }]
        }>
        <View style={[column, isWide && styles.wideHeaderRow]}>
          <View style={styles.titleRow}>
            <View style={styles.titleText}>
              <ThemedText
                type="title"
                accessibilityRole="header"
                style={!isWide && { color: palette.onHeader }}>
                {title}
              </ThemedText>
              {subtitle ? (
                <ThemedText
                  style={[
                    styles.subtitle,
                    { color: isWide ? palette.textMuted : palette.onHeaderMuted },
                  ]}>
                  {subtitle}
                </ThemedText>
              ) : null}
            </View>
            {isWide ? null : <LogoBadge />}
          </View>
          {accessory ? (
            <View style={isWide ? styles.wideAccessory : styles.accessory}>{accessory}</View>
          ) : null}
        </View>
      </View>
      <View style={isWide ? styles.wideContent : styles.content}>
        <View style={[column, styles.stack]}>{children}</View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 48 },
  column: { width: '100%', alignSelf: 'center' },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg },
  wideHeader: { paddingHorizontal: 32, paddingTop: 40 },
  wideHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxl },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexGrow: 1, flexShrink: 1 },
  titleText: { flex: 1 },
  subtitle: { fontSize: 15, lineHeight: 21 },
  accessory: { marginTop: spacing.md },
  wideAccessory: { width: 380 },
  content: { padding: spacing.xl },
  stack: { gap: spacing.xl },
  wideContent: { padding: 32 },
});
