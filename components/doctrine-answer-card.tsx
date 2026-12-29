import { StyleSheet, View } from 'react-native';

import { ExternalLink } from '@/components/external-link';
import { ReportAnswer } from '@/components/report-answer';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { spacing } from '@/constants/spacing';
import { usePalette } from '@/hooks/use-palette';
import type { DoctrineAnswer } from '@/utils/doctrine';

/** One question, its answer and, word for word, the passages that the answer cites. */
export function DoctrineAnswerCard({ question, answer, sources }: DoctrineAnswer & { question: string }) {
  const palette = usePalette();

  return (
    <Card style={styles.card}>
      <ThemedText type="subtitle" accessibilityRole="header">
        {question}
      </ThemedText>
      <ThemedText selectable>{answer}</ThemedText>
      {sources.map(({ title, ref, text, note, source }, index) => (
        <View key={index} style={[styles.source, { borderLeftColor: palette.tint }]}>
          <ExternalLink href={source}>
            <ThemedText tone="tint" style={styles.reference}>
              [{index + 1}] {title}, {ref}
            </ThemedText>
          </ExternalLink>
          <ThemedText selectable tone="textMuted" style={styles.quote}>
            {text}
          </ThemedText>
          {note ? <ThemedText style={styles.note}>Nota: {note}</ThemedText> : null}
        </View>
      ))}
      {sources.length > 0 ? (
        <ReportAnswer feature="doctrine" question={question} answer={answer} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.md },
  source: { borderLeftWidth: 3, paddingLeft: spacing.md, gap: 2 },
  reference: { fontSize: 14, lineHeight: 20, fontWeight: '800' },
  note: { fontSize: 14, lineHeight: 20, fontWeight: '700' },
  quote: { fontSize: 15, lineHeight: 22 },
});
