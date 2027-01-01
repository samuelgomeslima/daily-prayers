import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { AiConsent } from '@/components/ai-consent';
import { AuthForm } from '@/components/auth-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { VoiceInput } from '@/components/voice-input';
import { CONTENT_WIDTH } from '@/constants/spacing';
import { Colors } from '@/constants/theme';
import { useAiConsent } from '@/contexts/ai-consent-context';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { MAX_SEARCH_LENGTH, useNotesSearch } from '@/hooks/use-notes-search';
import { usePalette } from '@/hooks/use-palette';
import { useThemeColor } from '@/hooks/use-theme-color';
import { logFailure } from '@/utils/error-report';
import type { Language } from '@/utils/languages';
import { getSupabase } from '@/utils/supabase';

type NoteRow = {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

const NOTE_COLUMNS = 'id, title, content, created_at, updated_at';

type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatUpdatedAt(value: string, language: Language) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  try {
    const datePart = date.toLocaleDateString(language, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const timePart = date.toLocaleTimeString(language, {
      hour: '2-digit',
      minute: '2-digit',
    });

    return `${datePart} · ${timePart}`;
  } catch (error) {
    logFailure('Não foi possível formatar a data da anotação.', error);
    return date.toISOString();
  }
}

function sortNotes(notes: Note[]) {
  return [...notes].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export default function NotesScreen() {
  const { language, t } = useLanguage();
  const { user, isInitializing } = useAuth();
  const userId = user?.id ?? null;

  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  // While the text of an audio is on its way, the form must stay on the same note.
  const [isDictating, setIsDictating] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);

  const palette = usePalette();
  const surface = useThemeColor({}, 'surface');
  const surfaceMuted = useThemeColor({}, 'surfaceMuted');
  const borderColor = useThemeColor({}, 'border');
  const inputText = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({}, 'textMuted');
  const accentColor = useThemeColor({}, 'tint');
  const mutedText = useThemeColor({}, 'textMuted');
  const overlayColor = useThemeColor({}, 'overlay');

  const resetForm = useCallback(() => {
    setTitle('');
    setContent('');
    setEditingNoteId(null);
  }, []);

  const fetchNotes = useCallback(async () => {
    if (!userId) {
      return;
    }

    setNotesError(null);
    setIsFetching(true);

    const { data, error } = await getSupabase()
      .from('notes')
      .select(NOTE_COLUMNS)
      .order('updated_at', { ascending: false });

    if (error) {
      logFailure('Falha ao carregar as anotações.', error);
      setNotesError('Não foi possível carregar as anotações. Tente novamente.');
    } else {
      setNotes(data.map(toNote));
    }

    setIsFetching(false);
  }, [userId]);

  // Another account (or none) must never see the previous one's notes or draft.
  useEffect(() => {
    setNotes([]);
    resetForm();
    void fetchNotes();
  }, [fetchNotes, resetForm]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchNotes();
    setIsRefreshing(false);
  }, [fetchNotes]);

  const handleSaveNote = useCallback(async () => {
    const values = { title: title.trim(), content: content.trim() };

    if (!values.title && !values.content) {
      return;
    }

    setNotesError(null);
    setIsSaving(true);

    const table = getSupabase().from('notes');
    const { data, error } = await (editingNoteId
      ? table.update(values).eq('id', editingNoteId)
      : table.insert(values)
    )
      .select(NOTE_COLUMNS)
      .single();

    if (error) {
      logFailure('Falha ao salvar a anotação.', error);
      setNotesError('Não foi possível salvar a anotação. Tente novamente.');
    } else {
      const savedNote = toNote(data);

      setNotes((current) =>
        sortNotes([savedNote, ...current.filter((note) => note.id !== savedNote.id)]),
      );
      resetForm();
    }

    setIsSaving(false);
  }, [content, editingNoteId, resetForm, title]);

  const handleSpokenText = useCallback((text: string) => {
    setContent((current) => [current.trimEnd(), text].filter(Boolean).join('\n\n'));
  }, []);

  const handleSelectNote = useCallback((note: Note) => {
    setEditingNoteId(note.id);
    setTitle(note.title);
    setContent(note.content);
  }, []);

  const handleDeleteNote = useCallback(
    async (id: string) => {
      setNotesError(null);

      const { error } = await getSupabase().from('notes').delete().eq('id', id);

      if (error) {
        logFailure('Falha ao remover a anotação.', error);
        setNotesError('Não foi possível remover a anotação. Tente novamente.');
        return;
      }

      setNotes((current) => current.filter((note) => note.id !== id));

      if (editingNoteId === id) {
        resetForm();
      }
    },
    [editingNoteId, resetForm],
  );

  const { hasConsent: hasAiConsent } = useAiConsent();
  const {
    results: meaningResults,
    notice: searchNotice,
    isSearching,
    search: searchByMeaning,
  } = useNotesSearch(notes, searchTerm);

  const foundWords = useMemo(
    () => new Map(meaningResults?.map(({ note, words }) => [note.id, words])),
    [meaningResults],
  );

  const filteredNotes = useMemo(() => {
    if (meaningResults) {
      return meaningResults.map(({ note }) => note);
    }

    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      return notes;
    }

    return notes.filter((note) => {
      const haystack = `${note.title} ${note.content}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [meaningResults, notes, searchTerm]);

  const isSaveDisabled = isSaving || isDictating || (!title.trim() && !content.trim());

  const renderItem = useCallback(
    ({ item }: { item: Note }) => {
      const isActive = editingNoteId === item.id;
      const words = foundWords.get(item.id);

      return (
        <Pressable
          accessibilityHint={t('Toque para carregar a anotação no formulário')}
          accessibilityRole="button"
          accessibilityState={{ selected: isActive }}
          disabled={isDictating}
          onPress={() => handleSelectNote(item)}
          style={({ pressed }) => [
            styles.noteCard,
            {
              backgroundColor: surface,
              borderColor: isActive ? accentColor : `${borderColor}A6`,
            },
            pressed && styles.noteCardPressed,
            isActive && styles.noteCardActive,
          ]}>
          <View style={styles.noteCardHeader}>
            <ThemedText style={styles.noteTitle} numberOfLines={1}>
              {item.title || t('Sem título')}
            </ThemedText>
            <ThemedText style={[styles.noteMeta, { color: mutedText }]}>
              {formatUpdatedAt(item.updatedAt, language)}
            </ThemedText>
          </View>
          {item.content ? (
            <ThemedText style={styles.noteContent} numberOfLines={3}>
              {item.content}
            </ThemedText>
          ) : null}
          {words ? (
            <ThemedText style={[styles.foundWords, { color: accentColor }]} numberOfLines={2}>{t('Encontrada por: {words}', { words: words.slice(0, 5).join(', ') })}</ThemedText>
          ) : null}
          <View style={styles.noteActions}>
            <Pressable
              accessibilityHint={t('Remove a anotação da lista')}
              accessibilityRole="button"
              disabled={isDictating && isActive}
              onPress={() => handleDeleteNote(item.id)}
              style={({ pressed }) => [
                styles.deleteButton,
                {
                  borderColor: `${palette.danger}66`,
                  backgroundColor: overlayColor,
                },
                pressed && styles.deleteButtonPressed,
              ]}>
              <ThemedText
                style={[
                  styles.deleteButtonLabel,
                  { color: palette.danger },
                ]}>{t('Excluir')}</ThemedText>
            </Pressable>
            {isActive ? (
              <ThemedText style={[styles.editingBadge, { color: accentColor }]}>{t('Editando')}</ThemedText>
            ) : null}
          </View>
        </Pressable>
      );
    },
    [accentColor, borderColor, editingNoteId, foundWords, handleDeleteNote, handleSelectNote, isDictating, language, mutedText, overlayColor, palette, surface, t],
  );

  if (isInitializing && !user) {
    return (
      <View style={[styles.flex, styles.centered]}>
        <ActivityIndicator size="large" color={accentColor} />
      </View>
    );
  }

  if (!user) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}>
        <ThemedView style={[styles.container, styles.centered, styles.authContainer]}>
          <AuthForm
            title={t('Acesse suas anotações')}
            description={t('Entre na sua conta para salvar anotações e vê-las em qualquer aparelho.')}
          />
        </ThemedView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}>
      <ThemedView style={styles.container}>
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={accentColor}
              colors={[accentColor]}
            />
          }
          ListHeaderComponent={
            <View style={styles.header}>
              <ThemedText style={[styles.lead, { color: mutedText }]}>{t('Guarde reflexões e intenções de oração para retomar depois.')}</ThemedText>
              {notesError ? (
                <ThemedView style={[styles.errorBanner, { borderColor: `${palette.tint}40` }]}
                  lightColor={Colors.light.surface}
                  darkColor={Colors.dark.surface}>
                  <ThemedText tone="danger" style={[styles.errorMessage, { textAlign: 'left' }]}>{t(notesError)}</ThemedText>
                </ThemedView>
              ) : null}
              <TextInput
                value={searchTerm}
                onChangeText={setSearchTerm}
                placeholder={t('Pesquisar anotações')}
                placeholderTextColor={placeholderColor}
                style={[
                  styles.input,
                  { backgroundColor: surface, borderColor, color: inputText },
                ]}
                autoCapitalize="sentences"
                autoCorrect
                accessibilityLabel={t('Pesquisar anotações')}
                returnKeyType="search"
                maxLength={MAX_SEARCH_LENGTH}
                onSubmitEditing={() => hasAiConsent && void searchByMeaning()}
              />
              {searchTerm.trim() && notes.length > 0 ? (
                <View style={styles.meaningSearch} accessibilityLiveRegion="polite">
                  {isSearching ? (
                    <View style={styles.searching}>
                      <ActivityIndicator color={accentColor} />
                      <ThemedText tone="textMuted">{t('Procurando pelo sentido...')}</ThemedText>
                    </View>
                  ) : meaningResults ? (
                    <>
                      {searchNotice ? (
                        <ThemedText style={styles.searchNote}>{t(searchNotice)}</ThemedText>
                      ) : null}
                      {meaningResults.length > 0 ? (
                        <ThemedText tone="textMuted" style={styles.searchNote}>
                          {meaningResults.length === 1
                            ? t('1 anotação encontrada.')
                            : t('{count} anotações encontradas, da mais próxima do assunto à mais distante.', { count: meaningResults.length })}
                        </ThemedText>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <AiConsent
                        label={t('Buscar pelo sentido')}
                        sends={t('Ela recebe só o que você escreve na busca. Suas anotações não vão.')}>
                        <Button
                          label={t('Buscar pelo sentido')}
                          variant="outline"
                          onPress={() => void searchByMeaning()}
                        />
                      </AiConsent>
                      <ThemedText tone="textMuted" style={styles.searchNote}>{t('Encontra também anotações que falam do assunto com outras palavras. Só o que você escreve na busca vai para um serviço externo de IA. Suas anotações não vão.')}</ThemedText>
                    </>
                  )}
                </View>
              ) : null}
              <ThemedView
                style={[styles.formCard, { borderColor }]}
                lightColor={Colors.light.surface}
                darkColor={Colors.dark.surface}>
                <ThemedText type="subtitle" style={styles.formTitle}>
                  {editingNoteId ? t('Editar anotação') : t('Nova anotação')}
                </ThemedText>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder={t('Título da anotação')}
                  placeholderTextColor={placeholderColor}
                  style={[
                    styles.input,
                    { backgroundColor: surface, borderColor, color: inputText },
                  ]}
                  accessibilityLabel={t('Título da anotação')}
                  autoCapitalize="sentences"
                  autoCorrect
                />
                <TextInput
                  value={content}
                  onChangeText={setContent}
                  placeholder={t('Escreva aqui suas anotações')}
                  placeholderTextColor={placeholderColor}
                  style={[
                    styles.textarea,
                    { backgroundColor: surface, borderColor, color: inputText },
                  ]}
                  accessibilityLabel={t('Conteúdo da anotação')}
                  multiline
                  textAlignVertical="top"
                />
                <VoiceInput
                  key={userId}
                  label={t('Gravar áudio')}
                  maxMinutes={10}
                  onText={handleSpokenText}
                  onBusyChange={setIsDictating}
                />
                <View style={styles.formActions}>
                  {editingNoteId ? (
                    <Pressable
                      accessibilityRole="button"
                      disabled={isDictating}
                      onPress={resetForm}
                      style={({ pressed }) => [
                        styles.secondaryButton,
                        {
                          borderColor,
                          backgroundColor: surfaceMuted,
                        },
                        pressed && styles.secondaryButtonPressed,
                      ]}>
                      <ThemedText style={styles.secondaryButtonLabel}>{t('Cancelar')}</ThemedText>
                    </Pressable>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    onPress={handleSaveNote}
                    disabled={isSaveDisabled}
                    style={({ pressed }) => [
                      styles.primaryButton,
                      { backgroundColor: accentColor },
                      pressed && !isSaveDisabled && styles.primaryButtonPressed,
                      isSaveDisabled && styles.primaryButtonDisabled,
                    ]}>
                    <ThemedText tone="onTint" style={styles.primaryButtonLabel}>
                      {isSaving ? t('Salvando...') : editingNoteId ? t('Atualizar anotação') : t('Salvar anotação')}
                    </ThemedText>
                  </Pressable>
                </View>
              </ThemedView>
            </View>
          }
          ListEmptyComponent={
            <ThemedView
              style={styles.emptyState}
              lightColor={palette.surfaceMuted}
              darkColor={palette.surfaceMuted}>
              {isFetching ? (
                <ActivityIndicator size="small" color={accentColor} />
              ) : (
                <>
                  <ThemedText style={styles.emptyStateTitle}>{t('Nenhuma anotação encontrada')}</ThemedText>
                  <ThemedText style={[styles.emptyStateSubtitle, { color: mutedText }]}>
                    {searchTerm
                      ? t('Tente ajustar os termos de busca para localizar uma anotação existente.')
                      : t('Escreva sua primeira anotação acima para organizar pensamentos e inspirações.')}
                  </ThemedText>
                </>
              )}
            </ThemedView>
          }
          keyboardShouldPersistTaps="handled"
        />
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  listContent: {
    width: '100%',
    maxWidth: CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 56,
    gap: 16,
  },
  header: {
    gap: 16,
  },
  lead: {
    lineHeight: 20,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  meaningSearch: {
    gap: 8,
  },
  searching: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  searchNote: {
    fontSize: 14,
    lineHeight: 20,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 140,
  },
  formCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    gap: 16,
  },
  formTitle: {
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'flex-end',
  },
  primaryButton: {
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  primaryButtonPressed: {
    opacity: 0.85,
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  primaryButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  secondaryButton: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  secondaryButtonPressed: {
    opacity: 0.7,
  },
  secondaryButtonLabel: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  noteCard: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
    borderWidth: 1,
  },
  noteCardPressed: {
    opacity: 0.85,
  },
  noteCardActive: {
    borderWidth: 2,
  },
  noteCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  noteTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
  },
  noteMeta: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  noteContent: {
    fontSize: 15,
    lineHeight: 20,
  },
  foundWords: {
    fontSize: 13,
    lineHeight: 18,
  },
  noteActions: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  deleteButtonPressed: {
    opacity: 0.7,
  },
  deleteButtonLabel: {
    fontWeight: '600',
  },
  editingBadge: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  emptyState: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 8,
    borderRadius: 18,
    paddingHorizontal: 24,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptyStateSubtitle: {
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  authContainer: {
    padding: 20,
  },
  errorMessage: {
    textAlign: 'center',
    fontSize: 14,
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
});
