import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { spacing } from '@/constants/spacing';
import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { buildApiUrl } from '@/utils/api-endpoint';
import {
  filterConfessions,
  filterMasses,
  groupMassesByTime,
  listNeighborhoods,
  type ConfessionPlace,
  type Mass,
  type MassTimes,
} from '@/utils/mass-times';

const SOURCE_URL = 'https://www.missadiariabh.com/missadiaria';
const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DAY_NAMES = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

type Mode = 'masses' | 'confessions';

function formatDate(isoDate: string) {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

function openMap(query: string) {
  Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`);
}

export default function MassTimesScreen() {
  const palette = Colors[useColorScheme() ?? 'light'];
  const [data, setData] = useState<MassTimes | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('masses');
  const [day, setDay] = useState(() => new Date().getDay());
  const [neighborhood, setNeighborhood] = useState<string | null>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setError(null);

    try {
      const endpoint = Platform.OS === 'web' ? '/api/mass-times' : buildApiUrl('/mass-times');

      if (!endpoint) {
        throw new Error('O endereço do servidor não está configurado neste aplicativo.');
      }

      const response = await fetch(endpoint);
      const payload = await response.json().catch(() => null);

      if (!response.ok || !Array.isArray(payload?.masses)) {
        throw new Error(payload?.message ?? 'Não foi possível carregar os horários agora.');
      }

      setData(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar os horários agora.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const neighborhoods = useMemo(
    () => (data ? listNeighborhoods([...data.masses, ...data.confessions]) : []),
    [data],
  );
  const filter = useMemo(() => ({ day, neighborhood, search }), [day, neighborhood, search]);
  const groups = useMemo(() => (data ? groupMassesByTime(filterMasses(data.masses, filter)) : []), [data, filter]);
  const places = useMemo(() => (data ? filterConfessions(data.confessions, filter) : []), [data, filter]);
  const withoutNeighborhood = useMemo(() => {
    if (!data || !neighborhood || mode !== 'masses') {
      return 0;
    }

    const hidden = filterMasses(data.masses, { day, search }).filter((mass) => !mass.neighborhood);
    return new Set(hidden.map((mass) => mass.name)).size;
  }, [data, day, mode, neighborhood, search]);

  if (!data) {
    return (
      <ThemedView style={styles.centered}>
        {error ? (
          <>
            <ThemedText style={styles.centeredText}>{error}</ThemedText>
            <Chip label="Tentar de novo" selected onPress={load} />
            <ExternalLink href={SOURCE_URL}>
              <ThemedText type="link">Abrir missadiariabh.com</ThemedText>
            </ExternalLink>
          </>
        ) : (
          <ActivityIndicator size="large" color={palette.tint} accessibilityLabel="Carregando horários" />
        )}
      </ThemedView>
    );
  }

  const isEmpty = mode === 'masses' ? groups.length === 0 : places.length === 0;
  const notices = mode === 'masses' ? data.notices.filter((notice) => notice.day === day) : [];

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View>
          <ThemedText style={styles.source}>
            Belo Horizonte e algumas igrejas de Nova Lima.
            {data.source.updatedAt ? ` Lista atualizada em ${formatDate(data.source.updatedAt)}.` : ''} Confirme com a
            paróquia antes de ir.
          </ThemedText>
          <ExternalLink href={SOURCE_URL}>
            <ThemedText type="link" style={styles.sourceLink}>
              Fonte: missadiariabh.com, de {data.source.credit}
            </ThemedText>
          </ExternalLink>
        </View>

        <View style={styles.row}>
          <Chip label="Missas" selected={mode === 'masses'} onPress={() => setMode('masses')} grow />
          <Chip label="Confissões" selected={mode === 'confessions'} onPress={() => setMode('confessions')} grow />
        </View>

        <View style={styles.days}>
          {DAYS.map((label, index) => (
            <Chip
              key={label}
              label={label}
              accessibilityLabel={DAY_NAMES[index]}
              selected={day === index}
              onPress={() => setDay(index)}
              grow
              compact
            />
          ))}
        </View>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar igreja ou bairro"
          accessibilityLabel="Buscar igreja ou bairro"
          placeholderTextColor={palette.icon}
          autoCorrect={false}
          style={[
            styles.input,
            { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text },
          ]}
        />

        <View style={styles.row}>
          <Chip
            label={`Bairro: ${neighborhood ?? 'todos'}`}
            expanded={isPickerOpen}
            selected={neighborhood !== null}
            onPress={() => setIsPickerOpen((open) => !open)}
          />
          {neighborhood ? <Chip label="Limpar" onPress={() => setNeighborhood(null)} /> : null}
        </View>

        {isPickerOpen ? (
          <View style={styles.wrap}>
            {neighborhoods.map((name) => (
              <Chip
                key={name}
                label={name}
                selected={name === neighborhood}
                onPress={() => {
                  setNeighborhood(name);
                  setIsPickerOpen(false);
                }}
              />
            ))}
          </View>
        ) : null}

        {notices.map((notice) => (
          <ThemedText key={notice.text} style={styles.note}>
            Aviso: {notice.text}
          </ThemedText>
        ))}

        {isEmpty ? (
          <ThemedText style={styles.centeredText}>
            {mode === 'masses' ? 'Nenhuma missa encontrada' : 'Nenhuma confissão encontrada'} para {DAY_NAMES[day]} com
            esses filtros.
          </ThemedText>
        ) : mode === 'masses' ? (
          groups.map((group) => (
            <View
              key={group.time ?? 'sem-horario'}
              style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <ThemedText style={[styles.time, { color: palette.tint }]}>
                {group.time ?? 'Horário não informado'}
              </ThemedText>
              {group.masses.map((mass, index) => (
                <MassRow key={`${mass.name}-${index}`} mass={mass} />
              ))}
            </View>
          ))
        ) : (
          places.map((place) => <ConfessionCard key={place.name + place.address} place={place} />)
        )}

        {withoutNeighborhood > 0 ? (
          <ThemedText style={styles.note}>
            {withoutNeighborhood === 1
              ? '1 igreja com missa neste dia não tem bairro informado na fonte e ficou fora deste filtro.'
              : `${withoutNeighborhood} igrejas com missa neste dia não têm bairro informado na fonte e ficaram fora deste filtro.`}
          </ThemedText>
        ) : null}
      </ScrollView>
    </ThemedView>
  );
}

function MassRow({ mass }: { mass: Mass }) {
  const place = [mass.name, mass.neighborhood, 'Belo Horizonte MG'].filter(Boolean).join(', ');

  return (
    <Pressable accessibilityRole="link" accessibilityHint="Abre a busca no mapa" onPress={() => openMap(place)}>
      <ThemedText style={styles.name}>{mass.name}</ThemedText>
      {mass.neighborhood ? <ThemedText style={styles.detail}>{mass.neighborhood}</ThemedText> : null}
      {mass.notes.length ? <ThemedText style={styles.note}>{mass.notes.join(' · ')}</ThemedText> : null}
    </Pressable>
  );
}

function ConfessionCard({ place }: { place: ConfessionPlace }) {
  const palette = Colors[useColorScheme() ?? 'light'];
  const { phone } = place;

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <ThemedText style={styles.name}>{place.name}</ThemedText>
      {place.schedule.map((line, index) => (
        <ThemedText key={index} style={styles.detail}>
          {line}
        </ThemedText>
      ))}
      <Pressable
        accessibilityRole="link"
        accessibilityHint="Abre a busca no mapa"
        onPress={() => openMap(`${place.name}, ${place.address}`)}>
        <ThemedText style={[styles.action, { color: palette.tint }]}>{place.address}</ThemedText>
      </Pressable>
      {phone ? (
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(`tel:+55${phone.replace(/\D/g, '')}`)}>
          <ThemedText style={[styles.action, { color: palette.tint }]}>Ligar: {phone}</ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}

type ChipProps = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  expanded?: boolean;
  grow?: boolean;
  compact?: boolean;
  accessibilityLabel?: string;
};

function Chip({ label, onPress, selected = false, expanded, grow, compact, accessibilityLabel }: ChipProps) {
  const palette = Colors[useColorScheme() ?? 'light'];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected, expanded }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        compact && styles.chipCompact,
        grow && styles.chipGrow,
        {
          backgroundColor: selected ? palette.heroAccent : palette.surface,
          borderColor: selected ? palette.tint : palette.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <ThemedText style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: spacing.lg,
    paddingBottom: 56,
    gap: spacing.md,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.xxl },
  centeredText: { textAlign: 'center', paddingVertical: spacing.lg },
  source: { fontSize: 14, lineHeight: 20 },
  sourceLink: { fontSize: 14, lineHeight: 24 },
  row: { flexDirection: 'row', gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  days: { flexDirection: 'row', gap: spacing.xs },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, fontSize: 16 },
  card: { borderWidth: 1, borderRadius: 14, padding: spacing.lg, gap: spacing.sm },
  time: { fontSize: 20, lineHeight: 26, fontWeight: '700', fontFamily: Fonts.rounded },
  name: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  detail: { fontSize: 14, lineHeight: 20 },
  note: { fontSize: 13, lineHeight: 18, fontStyle: 'italic' },
  action: { fontSize: 14, lineHeight: 22 },
  chip: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipCompact: { paddingHorizontal: spacing.xs },
  chipGrow: { flex: 1 },
  chipLabel: { fontSize: 14, lineHeight: 20 },
  chipLabelSelected: { fontWeight: '700' },
});
