import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { categories, CategoryId } from '@/data/categories';
import { sections, SectionId } from '@/data/sections';
import { composeTechniques } from '@/data/packs';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { getCompositionPreset } from '@/data/composition-presets';
import CategoryPill from '@/components/CategoryPill';

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const compositionPresetId = useSettingsStore((s) => s.compositionPresetId);

  const preset = getCompositionPreset(compositionPresetId);
  const availableTechniques = useMemo(
    () => (preset ? composeTechniques(preset.techniquePacks) : []),
    [preset]
  );

  const availableCategoryIds = useMemo(
    () => Array.from(new Set(availableTechniques.map((t) => t.category))),
    [availableTechniques]
  );

  const availableSections = useMemo(
    () =>
      sections.filter((section) =>
        section.categoryIds.some((catId) => availableCategoryIds.includes(catId))
      ),
    [availableCategoryIds]
  );

  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);

  const visibleCategoryIds = useMemo(
    () =>
      activeSection
        ? sections.find((s) => s.id === activeSection)?.categoryIds ?? []
        : availableCategoryIds,
    [activeSection, availableCategoryIds]
  );

  const visibleCategories = useMemo(
    () =>
      categories.filter(
        (category) =>
          availableCategoryIds.includes(category.id) && visibleCategoryIds.includes(category.id)
      ),
    [availableCategoryIds, visibleCategoryIds]
  );

  const filtered = useMemo(
    () =>
      activeCategory
        ? availableTechniques.filter((t) => t.category === activeCategory)
        : availableTechniques.filter((t) => visibleCategoryIds.includes(t.category)),
    [activeCategory, availableTechniques, visibleCategoryIds]
  );

  const categoryLabelById = useMemo(
    () => Object.fromEntries(categories.map((category) => [category.id, category.label])),
    []
  );

  React.useEffect(() => {
    if (activeCategory && !visibleCategoryIds.includes(activeCategory)) {
      setActiveCategory(null);
    }
  }, [activeCategory, visibleCategoryIds]);

  const tierColor = (tier: string) =>
    tier === 'beginner' ? Colors.accent : tier === 'intermediate' ? Colors.amber : Colors.red;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>Exercise Library</Text>
        <Text style={styles.subtitle}>{availableTechniques.length} techniques</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pills}
          style={styles.pillScroll}
        >
          <CategoryPill
            label="All Sections"
            icon="apps-outline"
            isActive={activeSection === null}
            onPress={() => setActiveSection(null)}
          />
          {availableSections.map((section) => (
            <CategoryPill
              key={section.id}
              label={section.label}
              icon={section.icon}
              isActive={activeSection === section.id}
              onPress={() => setActiveSection(activeSection === section.id ? null : section.id)}
            />
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pills}
          style={styles.pillScroll}
        >
          <CategoryPill
            label="All"
            icon="grid-outline"
            isActive={activeCategory === null}
            onPress={() => setActiveCategory(null)}
          />
          {visibleCategories.map((cat) => (
            <CategoryPill
              key={cat.id}
              label={cat.label}
              icon={cat.icon}
              isActive={activeCategory === cat.id}
              onPress={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
            />
          ))}
        </ScrollView>

        {filtered.map((tech) => {
          const catLabel = categoryLabelById[tech.category] ?? '';
          const hasPrereqs = (tech.prerequisites ?? []).length > 0;

          return (
            <Pressable
              key={tech.id}
              style={styles.card}
              onPress={() => router.push(`/technique/${tech.id}`)}
            >
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.cardName} numberOfLines={1}>{tech.name}</Text>
                  {hasPrereqs && <Text style={styles.prereqBadge}>⚠️</Text>}
                </View>
                <View style={styles.badges}>
                  <View style={[styles.badge, { backgroundColor: tierColor(tech.tier) + '22' }]}>
                    <Text style={[styles.badgeText, { color: tierColor(tech.tier) }]}>
                      {tech.tier}
                    </Text>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeTextMuted}>{catLabel}</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.cardDesc} numberOfLines={2}>
                {tech.shortDescription}
              </Text>
              {tech.isTimed && tech.durationSeconds && (
                <View style={styles.durationRow}>
                  <Ionicons name="timer-outline" size={14} color={Colors.textMuted} />
                  <Text style={styles.durationText}>
                    {Math.floor(tech.durationSeconds / 60)}:{String(tech.durationSeconds % 60).padStart(2, '0')}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}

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
  scroll: {
    padding: Spacing.lg,
  },
  header: {
    color: Colors.text,
    fontSize: Font.size.hero,
    fontWeight: Font.weight.bold,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    marginTop: Spacing.xs,
  },
  pillScroll: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
    marginHorizontal: -Spacing.lg,
  },
  pills: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    marginBottom: Spacing.xs,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cardName: {
    color: Colors.text,
    fontSize: Font.size.md,
    fontWeight: Font.weight.semibold,
    flex: 1,
  },
  prereqBadge: {
    fontSize: 12,
  },
  badges: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
  },
  badgeText: {
    fontSize: Font.size.xs,
    fontWeight: Font.weight.medium,
    textTransform: 'capitalize',
  },
  badgeTextMuted: {
    fontSize: Font.size.xs,
    fontWeight: Font.weight.medium,
    color: Colors.textMuted,
  },
  cardDesc: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    lineHeight: 20,
    marginTop: Spacing.xs,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.sm,
  },
  durationText: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    fontVariant: ['tabular-nums'],
  },
});
