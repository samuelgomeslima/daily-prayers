import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { CONTENT_WIDTH, spacing } from '@/constants/spacing';
import { usePalette } from '@/hooks/use-palette';

type ReadingSheetProps = {
  visible: boolean;
  title: string;
  closeLabel: string;
  onClose: () => void;
  /** Under the title, over the liturgical colour. */
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

/** The whole window for one prayer, without the menu or anything else around it. */
export function ReadingSheet({
  visible,
  title,
  closeLabel,
  onClose,
  header,
  footer,
  children,
}: ReadingSheetProps) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();

  return (
    <Modal animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={[styles.window, { backgroundColor: palette.background }]}>
        <View style={{ backgroundColor: palette.header, paddingTop: insets.top }}>
          <View style={[styles.column, styles.header]}>
            <View style={styles.titleRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={closeLabel}
                onPress={onClose}
                style={styles.close}>
                <IconSymbol name="xmark.circle.fill" size={26} color={palette.onHeader} />
              </Pressable>
              <ThemedText
                type="subtitle"
                accessibilityRole="header"
                style={[styles.title, { color: palette.onHeader }]}>
                {title}
              </ThemedText>
            </View>
            {header}
          </View>
        </View>
        <View style={[styles.column, styles.body]}>{children}</View>
        {footer ? (
          <View
            style={{
              backgroundColor: palette.surface,
              borderTopColor: palette.border,
              borderTopWidth: 1,
              paddingBottom: insets.bottom,
            }}>
            <View style={[styles.column, styles.footer]}>{footer}</View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  window: { flex: 1 },
  column: { width: '100%', maxWidth: CONTENT_WIDTH, alignSelf: 'center' },
  header: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  close: { width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1 },
  body: { flex: 1 },
  footer: { padding: spacing.lg },
});
