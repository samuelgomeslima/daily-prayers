import { Link } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { HolySpiritSymbol } from '@/components/holy-spirit-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type MoreOption = {
  title: string;
  description: string;
  icon: Parameters<typeof IconSymbol>[0]['name'];
  href: string;
};

const OPTIONS: MoreOption[] = [
  {
    title: 'Minha conta',
    description: 'Entre para salvar seus terços e suas anotações.',
    icon: 'person.crop.circle.fill',
    href: '/account',
  },
  {
    title: 'Confissão',
    description: 'Faça o exame de consciência, guarde as datas e receba o lembrete mensal.',
    icon: 'heart.fill',
    href: '/confession',
  },
  {
    title: 'Missas e Confissões',
    description: 'Veja os horários por bairro em Belo Horizonte.',
    icon: 'building.columns.fill',
    href: '/mass-times',
  },
  {
    title: 'IA Católica',
    description: 'Converse com a assistente e receba orientações pastorais.',
    icon: 'bubble.left.and.bubble.right.fill',
    href: '/chat',
  },
  {
    title: 'Plano de Vida',
    description: 'Programe orações, leituras e sacramentos e marque o que cumpriu.',
    icon: 'checkmark.circle.fill',
    href: '/life-plan',
  },
  {
    title: 'Minhas missas',
    description: 'Marque no calendário os dias em que você foi à missa.',
    icon: 'calendar',
    href: '/mass',
  },
  {
    title: 'Anotações',
    description: 'Registre inspirações, intenções e lembretes espirituais.',
    icon: 'square.and.pencil',
    href: '/notes',
  },
  {
    title: 'Configurações',
    description: 'Ajuste preferências de oração, notificações e tema.',
    icon: 'gearshape.fill',
    href: '/settings',
  },
];

export default function MoreScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];

  return (
    <ThemedView style={styles.container} lightColor={Colors.light.background} darkColor={Colors.dark.background}>
      <HolySpiritSymbol size={220} opacity={0.12} style={styles.symbolTop} />
      <HolySpiritSymbol size={180} opacity={0.1} style={styles.symbolBottom} />
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        bounces
      >
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Ferramentas em destaque</ThemedText>
          <ThemedText style={styles.sectionSubtitle}>
            Escolha uma área e aprofunde sua vivência espiritual com curadoria pastoral.
          </ThemedText>
        </View>
        <View style={styles.optionsContainer}>
          {OPTIONS.map((option) => (
            <Link key={option.href} href={option.href} asChild>
              <Pressable
                style={({ pressed }) => [
                  styles.optionRow,
                  {
                    borderColor: `${palette.border}55`,
                    backgroundColor: colorScheme === 'dark' ? Colors.dark.surface : Colors.light.surface,
                    shadowColor: `${palette.tint}26`,
                    transform: [{ translateY: pressed ? 2 : 0 }],
                  },
                ]}
                android_ripple={{ color: `${palette.tint}1A` }}
              >
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: colorScheme === 'dark' ? `${palette.tint}22` : `${palette.tint}18`,
                      borderColor: `${palette.tint}35`,
                    },
                  ]}
                >
                  <IconSymbol name={option.icon} size={24} color={palette.tint} />
                </View>
                <View style={styles.optionContent}>
                  <ThemedText style={styles.optionTitle}>{option.title}</ThemedText>
                  <ThemedText style={styles.optionDescription} numberOfLines={2}>
                    {option.description}
                  </ThemedText>
                </View>
              </Pressable>
            </Link>
          ))}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 56,
  },
  symbolTop: {
    position: 'absolute',
    top: -70,
    right: -60,
  },
  symbolBottom: {
    position: 'absolute',
    bottom: -80,
    left: -60,
    transform: [{ scaleX: -1 }, { rotate: '-6deg' }],
  },
  sectionHeader: {
    marginTop: 8,
    gap: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  sectionSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.7,
  },
  optionsContainer: {
    gap: 12,
    marginTop: 20,
  },
  optionRow: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 4,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  optionContent: {
    flex: 1,
    gap: 4,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  optionDescription: {
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.75,
  },
});
