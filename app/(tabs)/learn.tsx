import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { learnCategories, learnArticles, LearnArticle } from '@/data/learn';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { composeArticles } from '@/data/packs';
import { getCompositionPreset } from '@/data/composition-presets';

const learnRouteForId = (id: string) => `/learn/${id}` as const;

const categorySortOrder: Record<LearnArticle['category'], number> = {
  foundations: 0,
  anatomy: 1,
  science: 2,
  techniques: 3,
  lifestyle: 4,
  skincare: 5,
  body: 6,
  grooming: 7,
  sleep: 8,
  supplements: 9,
  stretching: 10,
  teeth: 11,
  mental: 12,
};

export default function LearnScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const compositionPresetId = useSettingsStore((s) => s.compositionPresetId);

  const preset = getCompositionPreset(compositionPresetId);
  const availableArticles = useMemo(
    () => (preset ? composeArticles(preset.articlePacks) : learnArticles),
    [preset]
  );

  const [activeCategory, setActiveCategory] = useState<LearnArticle['category']>('foundations');

  const availableCategories = useMemo(
    () =>
      learnCategories
        .filter((cat) => availableArticles.some((article) => article.category === cat.id))
        .sort((a, b) => categorySortOrder[a.id] - categorySortOrder[b.id]),
    [availableArticles]
  );

  const filtered = useMemo(
    () => availableArticles.filter((a) => a.category === activeCategory),
    [availableArticles, activeCategory]
  );

  React.useEffect(() => {
    if (!availableCategories.some((cat) => cat.id === activeCategory) && availableCategories.length > 0) {
      setActiveCategory(availableCategories[0].id);
    }
  }, [activeCategory, availableCategories]);

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <Text style={styles.header}>Learn</Text>
      <Text style={styles.subheader}>Understand the science behind what you're doing</Text>

      {/* Category pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.pillScroll}
        contentContainerStyle={styles.pillRow}
      >
        {availableCategories.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              style={[styles.catPill, active && styles.catPillActive]}
              onPress={() => setActiveCategory(cat.id)}
            >
              <Text style={styles.catEmoji}>{cat.emoji}</Text>
              <Text style={[styles.catLabel, active && styles.catLabelActive]}>
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Article cards */}
      <ScrollView
        style={styles.articleList}
        contentContainerStyle={styles.articleListContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((article) => (
          <Pressable
            key={article.id}
            style={styles.articleCard}
            onPress={() => router.push(learnRouteForId(article.id))}
          >
            <View style={styles.articleHeader}>
              <Text style={styles.articleEmoji}>{article.emoji}</Text>
              <View style={styles.articleMeta}>
                <Text style={styles.readTime}>{article.readTimeMinutes} min read</Text>
              </View>
            </View>
            <Text style={styles.articleTitle}>{article.title}</Text>
            <Text style={styles.articleSubtitle}>{article.subtitle}</Text>
            {article.relatedTechniques && article.relatedTechniques.length > 0 && (
              <View style={styles.relatedRow}>
                <Text style={styles.relatedLabel}>
                  {article.relatedTechniques.length} related exercise{article.relatedTechniques.length > 1 ? 's' : ''}
                </Text>
              </View>
            )}
          </Pressable>
        ))}

        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No articles in this category</Text>
            <Text style={styles.emptyDesc}>Try another category or switch your program preset.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    color: Colors.text,
    fontSize: Font.size.xxl,
    fontWeight: Font.weight.bold,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xs,
  },
  subheader: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  pillScroll: {
    maxHeight: 48,
    marginBottom: Spacing.md,
  },
  pillRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catPillActive: {
    backgroundColor: Colors.accentDim,
    borderColor: Colors.accent,
  },
  catEmoji: {
    fontSize: 14,
  },
  catLabel: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.medium,
  },
  catLabelActive: {
    color: Colors.accent,
  },
  articleList: {
    flex: 1,
  },
  articleListContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.sm,
  },
  articleCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  articleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  articleEmoji: {
    fontSize: 28,
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readTime: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.medium,
  },
  articleTitle: {
    color: Colors.text,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.bold,
    marginBottom: 4,
  },
  articleSubtitle: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    lineHeight: 18,
  },
  relatedRow: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  relatedLabel: {
    color: Colors.accent,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.medium,
  },
  emptyState: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: Font.size.md,
    fontWeight: Font.weight.semibold,
  },
  emptyDesc: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    marginTop: Spacing.xs,
  },
});
