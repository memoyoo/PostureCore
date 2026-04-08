import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { getTechniqueById } from '@/data/techniques';
import { categories } from '@/data/categories';
import TimerWidget from '@/components/TimerWidget';
import { composeTechniques } from '@/data/packs';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { getCompositionPreset } from '@/data/composition-presets';

export default function TechniqueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [warningDismissed, setWarningDismissed] = useState(false);
  const compositionPresetId = useSettingsStore((s) => s.compositionPresetId);

  const preset = getCompositionPreset(compositionPresetId);
  const availableTechniques = preset ? composeTechniques(preset.techniquePacks) : [];

  const technique = availableTechniques.find((t) => t.id === id) ?? getTechniqueById(id);
  if (!technique) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Technique not found.</Text>
      </View>
    );
  }

  const catLabel = categories.find((c) => c.id === technique.category)?.label ?? '';
  const tierColor =
    technique.tier === 'beginner'
      ? Colors.accent
      : technique.tier === 'intermediate'
      ? Colors.amber
      : Colors.red;

  // Resolve prerequisite names
  const prereqNames = (technique.prerequisites ?? [])
    .map(
      (pid) =>
        availableTechniques.find((t) => t.id === pid)?.name ?? getTechniqueById(pid)?.name
    )
    .filter((name): name is string => !!name);

  const showWarning = prereqNames.length > 0 && !warningDismissed;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {showWarning && (
          <Pressable style={styles.warningBanner} onPress={() => setWarningDismissed(true)}>
            <View style={styles.warningContent}>
              <Text style={styles.warningText}>
                ⚠️ This technique builds on: {prereqNames.join(', ')}. Make sure you're comfortable with those first.
              </Text>
              <Ionicons name="close" size={16} color={Colors.amber} style={{ marginLeft: 8 }} />
            </View>
          </Pressable>
        )}

        <Text style={styles.name}>{technique.name}</Text>

        <View style={styles.metaRow}>
          <View style={[styles.metaBadge, { backgroundColor: tierColor + '22' }]}>
            <Text style={[styles.metaBadgeText, { color: tierColor }]}>{technique.tier}</Text>
          </View>
          <View style={styles.metaBadge}>
            <Text style={styles.metaBadgeTextMuted}>{catLabel}</Text>
          </View>
          <View style={styles.metaBadge}>
            <Text style={styles.metaBadgeTextMuted}>{technique.routineSlot}</Text>
          </View>
        </View>

        <Text style={styles.description}>{technique.shortDescription}</Text>

        {/* Video button or placeholder */}
        {technique.videoUrl ? (
          <Pressable
            style={styles.videoButton}
            onPress={() => technique.videoUrl && Linking.openURL(technique.videoUrl)}
          >
            <Ionicons name="play-circle" size={24} color={Colors.accent} />
            <Text style={styles.videoButtonText}>Watch Tutorial</Text>
          </Pressable>
        ) : (
          <View style={styles.videoPlaceholder}>
            <Ionicons name="play-circle-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.videoText}>Video coming soon</Text>
          </View>
        )}

        <Text style={styles.instructionsTitle}>Instructions</Text>
        {technique.instructions.map((step, i) => (
          <View key={i} style={styles.stepRow}>
            <View style={styles.stepBullet}>
              <Text style={styles.stepNumber}>{i + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}

        {technique.isTimed && technique.durationSeconds && (
          <View style={styles.timerSection}>
            <Text style={styles.timerTitle}>Timer</Text>
            <TimerWidget
              durationSeconds={technique.durationSeconds}
              breathingPattern={technique.breathingPattern}
            />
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
  topBar: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  scroll: {
    padding: Spacing.lg,
    paddingTop: 0,
  },
  warningBanner: {
    backgroundColor: Colors.amberDim,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.amber + '44',
  },
  warningContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  warningText: {
    color: Colors.amber,
    fontSize: Font.size.sm,
    flex: 1,
    lineHeight: 20,
  },
  name: {
    color: Colors.text,
    fontSize: Font.size.xxl,
    fontWeight: Font.weight.bold,
  },
  metaRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  metaBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
  },
  metaBadgeText: {
    fontSize: Font.size.sm,
    fontWeight: Font.weight.medium,
    textTransform: 'capitalize',
  },
  metaBadgeTextMuted: {
    fontSize: Font.size.sm,
    fontWeight: Font.weight.medium,
    color: Colors.textMuted,
    textTransform: 'capitalize',
  },
  description: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    lineHeight: 24,
    marginTop: Spacing.lg,
  },
  videoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.accentDim,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.accent + '44',
  },
  videoButtonText: {
    color: Colors.accent,
    fontSize: Font.size.md,
    fontWeight: Font.weight.semibold,
  },
  videoPlaceholder: {
    height: 200,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  videoText: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    marginTop: Spacing.sm,
  },
  instructionsTitle: {
    color: Colors.text,
    fontSize: Font.size.xl,
    fontWeight: Font.weight.bold,
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  stepBullet: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNumber: {
    color: Colors.accent,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.bold,
  },
  stepText: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    flex: 1,
    lineHeight: 22,
  },
  timerSection: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  timerTitle: {
    color: Colors.text,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.semibold,
    marginBottom: Spacing.sm,
  },
  errorText: {
    color: Colors.red,
    fontSize: Font.size.lg,
    textAlign: 'center',
    marginTop: 100,
  },
});
