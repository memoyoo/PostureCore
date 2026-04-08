import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { getArticleById } from '@/data/learn';
import { getTechniqueById } from '@/data/techniques';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { composeArticles } from '@/data/packs';
import { getCompositionPreset } from '@/data/composition-presets';

export default function LearnArticleScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const compositionPresetId = useSettingsStore((s) => s.compositionPresetId);

  const preset = getCompositionPreset(compositionPresetId);
  const availableArticles = preset ? composeArticles(preset.articlePacks) : [];

  const article = availableArticles.find((a) => a.id === id) ?? getArticleById(id);

  if (!article) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
        <Text style={styles.errorText}>Article not found</Text>
      </View>
    );
  }

  const relatedTechniques = (article.relatedTechniques ?? [])
    .map((tid) => getTechniqueById(tid))
    .filter((tech): tech is NonNullable<typeof tech> => tech !== undefined);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.headerBar}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.readTime}>{article.readTimeMinutes} min read</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Text style={styles.emoji}>{article.emoji}</Text>
        <Text style={styles.title}>{article.title}</Text>
        <Text style={styles.subtitle}>{article.subtitle}</Text>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Content paragraphs */}
        {article.content.map((paragraph, i) => (
          <Text key={i} style={styles.paragraph}>
            {paragraph}
          </Text>
        ))}

        {/* Video */}
        {article.videoUrl && (
          <Pressable
            style={styles.videoButton}
            onPress={() => article.videoUrl && Linking.openURL(article.videoUrl)}
          >
            <Ionicons name="play-circle" size={22} color={Colors.accent} />
            <Text style={styles.videoButtonText}>Watch Video</Text>
          </Pressable>
        )}

        {/* Related techniques */}
        {relatedTechniques.length > 0 && (
          <View style={styles.relatedSection}>
            <Text style={styles.relatedHeader}>Related Exercises</Text>
            {relatedTechniques.map((tech) => (
              <Pressable
                key={tech.id}
                style={styles.relatedCard}
                onPress={() => router.push(`/technique/${tech.id}`)}
              >
                <View style={styles.relatedInfo}>
                  <Text style={styles.relatedName}>{tech.name}</Text>
                  <Text style={styles.relatedDesc} numberOfLines={1}>
                    {tech.shortDescription}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
              </Pressable>
            ))}
          </View>
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  backButton: {
    padding: Spacing.sm,
  },
  readTime: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.medium,
    paddingRight: Spacing.sm,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  emoji: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  title: {
    color: Colors.text,
    fontSize: Font.size.hero,
    fontWeight: Font.weight.bold,
    lineHeight: 40,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    color: Colors.accent,
    fontSize: Font.size.md,
    fontWeight: Font.weight.medium,
    marginBottom: Spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  paragraph: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    lineHeight: 24,
    marginBottom: Spacing.md,
  },
  videoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.accentDim,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  videoButtonText: {
    color: Colors.accent,
    fontSize: Font.size.md,
    fontWeight: Font.weight.semibold,
  },
  relatedSection: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  relatedHeader: {
    color: Colors.text,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.bold,
    marginBottom: Spacing.md,
  },
  relatedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  relatedInfo: {
    flex: 1,
  },
  relatedName: {
    color: Colors.text,
    fontSize: Font.size.md,
    fontWeight: Font.weight.semibold,
  },
  relatedDesc: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    marginTop: 2,
  },
  errorText: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    padding: Spacing.lg,
  },
});
