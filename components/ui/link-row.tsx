import { type Href, Link } from 'expo-router';
import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { usePalette } from '@/hooks/use-palette';

type LinkRowProps = {
  title: string;
  description?: string;
  icon?: Parameters<typeof IconSymbol>[0]['name'];
  /** The screen is in another area: opens it over the first screen there, to have a way back. */
  leavesArea?: boolean;
} & ({ href: Href; url?: never } | { href?: never; url: `https://${string}` });

/** A line that opens a screen (href) or a page of another site (url). */
export function LinkRow({ title, description, icon, leavesArea, href, url }: LinkRowProps) {
  const palette = usePalette();
  const row = (
    <Pressable style={styles.row}>
      {icon ? (
        <View style={[styles.icon, { backgroundColor: palette.surfaceMuted }]}>
          <IconSymbol name={icon} size={22} color={palette.tint} />
        </View>
      ) : null}
      <View style={styles.text}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        {description ? (
          <ThemedText tone="textMuted" style={styles.description}>
            {description}
          </ThemedText>
        ) : null}
      </View>
      <IconSymbol
        name={url ? 'arrow.up.right' : 'chevron.right'}
        size={20}
        color={palette.textMuted}
      />
    </Pressable>
  );

  return url ? (
    <ExternalLink href={url} asChild>
      {row}
    </ExternalLink>
  ) : (
    <Link href={href as Href} withAnchor={leavesArea} asChild>
      {row}
    </Link>
  );
}

/** Rows in one card, with a title and a line between them. */
export function RowGroup({ title, children }: { title?: string; children: ReactNode }) {
  const palette = usePalette();

  return (
    <View style={styles.group}>
      {title ? (
        <ThemedText type="subtitle" accessibilityRole="header">
          {title}
        </ThemedText>
      ) : null}
      <Card>
        {Children.toArray(children).map((child, index) => (
          <Fragment key={index}>
            {index > 0 ? <View style={[styles.line, { backgroundColor: palette.border }]} /> : null}
            {child}
          </Fragment>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 10 },
  line: { height: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 64,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 1 },
  title: { fontWeight: '800', lineHeight: 22 },
  description: { fontSize: 14, lineHeight: 20 },
});
