import React, { useCallback, useEffect, useRef, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { useProtocolStore } from '@/stores/useProtocolStore';
import { useProgressStore } from '@/stores/useProgressStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useEntitlementStore } from '@/stores/useEntitlementStore';
import { getToday } from '@/utils/dates';
import { generateProtocol, getTechniqueSelectionReason } from '@/utils/generateProtocol';
import TechniqueCard from '@/components/TechniqueCard';
import { composeTechniques } from '@/data/packs';
import { getCompositionPreset } from '@/data/composition-presets';
import { safeNotification } from '@/utils/haptics';

const libraryRoute = '/(tabs)/library' as const;

export default function ProtocolScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { getTodayLog, toggleTechnique, getDaysUsed } = useProtocolStore();
  const { recordCompletion } = useProgressStore();
  const { goals, dailyTimeMinutes, experienceLevel, compositionPresetId, faceScanAreas, profile } = useSettingsStore();
  const isPro = useEntitlementStore((s) => s.isPro);

  const preset = useMemo(
    () => getCompositionPreset(compositionPresetId),
    [compositionPresetId]
  );

  const availableTechniqueCount = useMemo(
    () => (preset ? composeTechniques(preset.techniquePacks).length : 0),
    [preset]
  );

  const todayLog = getTodayLog();
  const daysUsed = getDaysUsed();
  const today = getToday();
  const setDayProtocol = useProtocolStore((s) => s.setDayProtocol);

  const hasRecordedRef = useRef(false);

  // Generate personalized protocol instead of showing ALL techniques
  const protocolTechniques = useMemo(
    () =>
      generateProtocol(
        goals,
        dailyTimeMinutes,
        experienceLevel,
        compositionPresetId,
        isPro ? faceScanAreas : [],
        profile
      ),
    [goals, dailyTimeMinutes, experienceLevel, compositionPresetId, faceScanAreas, isPro, profile]
  );

  const protocolReasonById = useMemo(() => {
    const scanAreas = isPro ? faceScanAreas : [];
    return Object.fromEntries(
      protocolTechniques.map((technique) => [
        technique.id,
        getTechniqueSelectionReason(technique, goals, scanAreas, profile),
      ])
    ) as Record<string, string>;
  }, [faceScanAreas, goals, isPro, profile, protocolTechniques]);

  const reasonPreview = useMemo(() => {
    if (protocolTechniques.length === 0) return null;
    return protocolReasonById[protocolTechniques[0].id] ?? null;
  }, [protocolReasonById, protocolTechniques]);

  const protocolTechniqueIds = useMemo(
    () => protocolTechniques.map((t) => t.id),
    [protocolTechniques]
  );

  useEffect(() => {
    setDayProtocol(today, protocolTechniqueIds);
  }, [today, protocolTechniqueIds, setDayProtocol]);

  const morningTechs = useMemo(
    () => protocolTechniques.filter((t) => t.routineSlot === 'morning' || t.routineSlot === 'both'),
    [protocolTechniques]
  );

  const eveningTechs = useMemo(
    () => protocolTechniques.filter((t) => t.routineSlot === 'evening' || t.routineSlot === 'both'),
    [protocolTechniques]
  );

  const morningDone = morningTechs.filter((t) => todayLog.morning[t.id]).length;
  const eveningDone = eveningTechs.filter((t) => todayLog.evening[t.id]).length;
  const totalDone = morningDone + eveningDone;
  const totalItems = morningTechs.length + eveningTechs.length;
  const pct = totalItems > 0 ? totalDone / totalItems : 0;

  useEffect(() => {
    if (pct >= 1 && !hasRecordedRef.current) {
      recordCompletion(today, pct);
      hasRecordedRef.current = true;
      safeNotification();
    } else if (pct < 1) {
      hasRecordedRef.current = false;
    }
  }, [pct, today, recordCompletion]);

  const renderSection = useCallback(
    (title: string, techs: typeof protocolTechniques, slot: 'morning' | 'evening') => (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {techs.map((tech) => (
          <TechniqueCard
            key={tech.id}
            technique={tech}
            isCompleted={todayLog[slot][tech.id] ?? false}
            selectionReason={protocolReasonById[tech.id]}
            onToggle={() => toggleTechnique(slot, tech.id)}
          />
        ))}
      </View>
    ),
    [protocolReasonById, todayLog, toggleTechnique]
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>Daily Protocol</Text>
        <Text style={styles.subtitle}>
          Day {daysUsed + 1} — {totalDone}/{totalItems} completed
        </Text>

        {reasonPreview ? (
          <View style={styles.reasonPreviewCard}>
            <Text style={styles.reasonPreviewLabel}>Protocol signal</Text>
            <Text style={styles.reasonPreviewText}>{reasonPreview}</Text>
          </View>
        ) : null}

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${pct * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>{Math.round(pct * 100)}%</Text>
        </View>

        {renderSection('Morning Routine ☀️', morningTechs, 'morning')}
        {renderSection('Evening Routine 🌙', eveningTechs, 'evening')}

        <Pressable
          style={styles.exploreLink}
          onPress={() => router.push(libraryRoute)}
        >
          <Text style={styles.exploreLinkText}>
            Showing {protocolTechniques.length} of {availableTechniqueCount} exercises · Explore all →
          </Text>
        </Pressable>

        {totalItems === 0 && (
          <Text style={styles.emptyHint}>No exercises matched your current preset and goals.</Text>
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
  reasonPreviewCard: {
    marginTop: Spacing.md,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  reasonPreviewLabel: {
    color: Colors.accent,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  reasonPreviewText: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    lineHeight: 18,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.surface,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 4,
  },
  progressText: {
    color: Colors.accent,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
    fontVariant: ['tabular-nums'],
    width: 45,
    textAlign: 'right',
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: Font.size.xl,
    fontWeight: Font.weight.bold,
    marginBottom: Spacing.md,
  },
  exploreLink: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  exploreLinkText: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.medium,
  },
  emptyHint: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
});
