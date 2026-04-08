import React, { useEffect, useMemo, useRef } from 'react';
import { View, Text, Animated, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { useEntitlementStore } from '@/stores/useEntitlementStore';
import type {
  FaceScanAnalysisMode,
  FaceScanBlueprint,
  FaceScanPriority,
  FaceScanScores,
} from '@/stores/useFaceScanStore';
import type { FaceScanArea } from '@/data/techniques';
import ScoreGauge from './ScoreGauge';
import { createFaceScanBlueprint } from '@/utils/faceScanInsights';

interface FaceScanResultsProps {
  scores: FaceScanScores;
  areas: FaceScanArea[];
  analysisMode?: FaceScanAnalysisMode;
  compact?: boolean;
  mode?: 'teaser' | 'full';
  blueprint?: FaceScanBlueprint;
}

const severityLabel = (severity: FaceScanPriority['severity']): string => {
  if (severity === 'high') return 'High Priority';
  if (severity === 'medium') return 'Medium Priority';
  return 'Low Priority';
};

const severityColor = (severity: FaceScanPriority['severity']): string => {
  if (severity === 'high') return Colors.red;
  if (severity === 'medium') return Colors.amber;
  return Colors.accent;
};

function LockedPreviewCard({ title, line, cta }: { title: string; line: string; cta: string }) {
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="button"
      style={styles.lockedCard}
      onPress={() => router.push('/paywall')}
    >
      <View style={styles.lockedHeaderRow}>
        <Text style={styles.lockedTitle}>{title}</Text>
        <View style={styles.lockPill}>
          <Text style={styles.lockPillText}>PRO</Text>
        </View>
      </View>
      <Text style={styles.lockedLine}>{line}</Text>
      <View style={styles.lockedFade} />
      <View style={styles.lockedFooter}>
        <Text style={styles.lockedFooterText}>{cta}</Text>
      </View>
    </Pressable>
  );
}

function TeaserLockedCard() {
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="button"
      style={styles.lockedCard}
      onPress={() => router.push('/paywall')}
    >
      <View style={styles.lockedHeaderRow}>
        <Text style={styles.lockedTitle}>Unlock your full Face Blueprint</Text>
        <View style={styles.lockPill}>
          <Text style={styles.lockPillText}>PRO</Text>
        </View>
      </View>
      <Text style={styles.lockedLine}>
        Get deep metrics, personal action map, 90-day roadmap, and precision checklist.
      </Text>
      <View style={styles.lockedFooter}>
        <Text style={styles.lockedFooterText}>Continue to Pro options</Text>
      </View>
    </Pressable>
  );
}

export default function FaceScanResults({
  scores,
  areas,
  analysisMode = 'live',
  compact = false,
  mode = 'full',
  blueprint,
}: FaceScanResultsProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const isPro = useEntitlementStore((s) => s.isPro);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 520,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 520,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const scanBlueprint = useMemo(
    () => blueprint ?? createFaceScanBlueprint(scores, areas, analysisMode),
    [analysisMode, areas, blueprint, scores]
  );

  const topPriorities = useMemo(
    () => scanBlueprint.priorities.slice(0, mode === 'teaser' ? 2 : 3),
    [mode, scanBlueprint.priorities]
  );

  const showProDeepCards = mode === 'full' && !compact;

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.cardTitle}>Your Face Blueprint</Text>
          <View style={analysisMode === 'live' ? styles.liveBadge : styles.estimateBadge}>
            <Text style={analysisMode === 'live' ? styles.liveBadgeText : styles.estimateBadgeText}>
              {analysisMode === 'live' ? 'Live Analysis' : 'Estimate Mode'}
            </Text>
          </View>
        </View>
        <Text style={styles.cardSubtitle}>Educational analysis, not medical advice</Text>

        <View style={styles.scoreRow}>
          <View style={styles.scoreBlock}>
            <Text style={styles.scoreLabel}>Current Score</Text>
            <Text style={styles.scoreValue}>{scores.overallScore}</Text>
          </View>
          <View style={styles.scoreDivider} />
          <View style={styles.scoreBlock}>
            <Text style={styles.scoreLabel}>Potential</Text>
            <Text style={[styles.scoreValue, styles.potentialValue]}>{scores.potentialScore}</Text>
          </View>
        </View>

        <Text style={styles.helperText}>Primary lever: {scanBlueprint.primaryLever}</Text>
        <Text style={styles.helperText}>Signal confidence: {scanBlueprint.confidence}%</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>What to Work on First</Text>
        <Text style={styles.cardSubtitle}>Highest ROI focus areas from your profile</Text>

        {topPriorities.map((priority, index) => (
          <View key={priority.area} style={styles.priorityRow}>
            <View style={styles.priorityNumber}>
              <Text style={styles.priorityNumberText}>{index + 1}</Text>
            </View>
            <View style={styles.priorityTextBlock}>
              <View style={styles.priorityLabelRow}>
                <Text style={styles.priorityLabel}>{priority.label}</Text>
                <Text style={[styles.priorityChip, { color: severityColor(priority.severity) }]}>
                  {severityLabel(priority.severity)}
                </Text>
              </View>
              <Text style={styles.priorityWhy}>Why it matters: {priority.why}</Text>
              <Text style={styles.priorityStart} numberOfLines={2}>
                Start here: {priority.startHere}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {mode === 'teaser' && !isPro && <TeaserLockedCard />}

      {mode === 'teaser' && isPro && !compact && (
        <View style={styles.unlockConfirmation}>
          <Ionicons name="sparkles-outline" size={16} color={Colors.accent} />
          <Text style={styles.unlockConfirmationText}>
            Pro unlocked: full blueprint appears in Settings.
          </Text>
        </View>
      )}

      {showProDeepCards && (
        isPro ? (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Core Metrics</Text>
              <Text style={styles.cardSubtitle}>Signals used for your blueprint ranking</Text>
              {scanBlueprint.metrics.map((metric, idx) => (
                <View key={metric.id} style={styles.metricRow}>
                  <ScoreGauge label={metric.label} score={metric.score} delay={idx * 120} />
                  <Text style={styles.metricNote}>{metric.note}</Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Personal Action Map</Text>
              <Text style={styles.cardSubtitle}>Morning, evening, and passive levers</Text>

              <Text style={styles.segmentTitle}>Morning</Text>
              {scanBlueprint.actionMap.morning.map((item) => (
                <View key={item.title} style={styles.actionItem}>
                  <Text style={styles.actionTitle}>{item.title}</Text>
                  <Text style={styles.actionBody}>{item.action}</Text>
                  <Text style={styles.actionReason}>{item.rationale}</Text>
                </View>
              ))}

              <Text style={styles.segmentTitle}>Evening</Text>
              {scanBlueprint.actionMap.evening.map((item) => (
                <View key={item.title} style={styles.actionItem}>
                  <Text style={styles.actionTitle}>{item.title}</Text>
                  <Text style={styles.actionBody}>{item.action}</Text>
                  <Text style={styles.actionReason}>{item.rationale}</Text>
                </View>
              ))}

              <Text style={styles.segmentTitle}>Passive</Text>
              {scanBlueprint.actionMap.passive.map((item) => (
                <View key={item.title} style={styles.actionItem}>
                  <Text style={styles.actionTitle}>{item.title}</Text>
                  <Text style={styles.actionBody}>{item.action}</Text>
                  <Text style={styles.actionReason}>{item.rationale}</Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>90-Day Progress Path</Text>
              {scanBlueprint.roadmap90.map((phase) => (
                <View key={phase.title} style={styles.roadmapItem}>
                  <Text style={styles.roadmapTitle}>{phase.title}</Text>
                  <Text style={styles.roadmapFocus}>Focus: {phase.focus}</Text>
                  <Text style={styles.roadmapExpected}>Expect: {phase.expectation}</Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Precision Checklist</Text>
              {scanBlueprint.precisionChecklist.map((item) => (
                <Text key={item} style={styles.checklistItem}>• {item}</Text>
              ))}
            </View>
          </>
        ) : (
          <>
            <LockedPreviewCard
              title="Deep Metric Breakdown"
              line="Symmetry drift, projection ratio, jaw support profile, and thirds balance."
              cta="Unlock full breakdown"
            />
            <LockedPreviewCard
              title="Personal Action Map"
              line="Morning, evening, and passive sequence tuned to your scan signals."
              cta="Unlock action map"
            />
            <LockedPreviewCard
              title="90-Day Progress Path"
              line="Weeks 1-2 calibration, 3-6 visible momentum, 7-12 refinement."
              cta="Unlock 90-day plan"
            />
            <LockedPreviewCard
              title="Precision Checklist"
              line="Key behaviors that accelerate outcomes and reduce drift."
              cta="Unlock precision checklist"
            />
          </>
        )
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    borderTopColor: 'rgba(255,255,255,0.06)',
    padding: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  cardTitle: {
    color: Colors.text,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.bold,
  },
  cardSubtitle: {
    color: Colors.textSecondary,
    fontSize: Font.size.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  liveBadge: {
    backgroundColor: Colors.accentDim,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  estimateBadge: {
    backgroundColor: Colors.amberDim,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  liveBadgeText: {
    color: Colors.accent,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.bold,
  },
  estimateBadgeText: {
    color: Colors.amber,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.bold,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  scoreBlock: {
    flex: 1,
    alignItems: 'center',
  },
  scoreDivider: {
    width: 1,
    height: 48,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  scoreLabel: {
    color: Colors.textSecondary,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.medium,
  },
  scoreValue: {
    color: Colors.text,
    fontSize: 42,
    fontWeight: Font.weight.bold,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  potentialValue: {
    color: Colors.accent,
  },
  helperText: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    marginTop: Spacing.sm,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  priorityNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  priorityNumberText: {
    color: Colors.accent,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.bold,
  },
  priorityTextBlock: {
    flex: 1,
  },
  priorityLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  priorityLabel: {
    color: Colors.text,
    fontSize: Font.size.md,
    fontWeight: Font.weight.semibold,
    flex: 1,
  },
  priorityChip: {
    fontSize: Font.size.xs,
    fontWeight: Font.weight.bold,
  },
  priorityWhy: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    marginTop: 2,
  },
  priorityStart: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    marginTop: 2,
  },
  metricRow: {
    marginBottom: Spacing.sm,
  },
  metricNote: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    marginTop: -4,
    marginBottom: Spacing.xs,
  },
  segmentTitle: {
    color: Colors.text,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  actionItem: {
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  actionTitle: {
    color: Colors.text,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.semibold,
  },
  actionBody: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    marginTop: 2,
  },
  actionReason: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    marginTop: 4,
  },
  roadmapItem: {
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.sm,
  },
  roadmapTitle: {
    color: Colors.text,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.bold,
  },
  roadmapFocus: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    marginTop: 2,
  },
  roadmapExpected: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    marginTop: 2,
  },
  checklistItem: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    marginBottom: 6,
    lineHeight: 18,
  },
  lockedCard: {
    backgroundColor: '#0F0F16',
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    overflow: 'hidden',
    shadowColor: Colors.accent,
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 20,
    elevation: 4,
  },
  lockedHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lockedTitle: {
    color: Colors.text,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.bold,
    flex: 1,
  },
  lockPill: {
    backgroundColor: Colors.accentDim,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  lockPillText: {
    color: Colors.accent,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.bold,
  },
  lockedLine: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    marginTop: Spacing.xs,
  },
  lockedFade: {
    height: 48,
    marginTop: Spacing.md,
    backgroundColor: 'rgba(15,15,22,0.85)',
    borderRadius: Radius.md,
  },
  lockedFooter: {
    marginTop: Spacing.md,
    backgroundColor: Colors.accent,
    borderRadius: Radius.full,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    shadowColor: Colors.accent,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },
  lockedFooterText: {
    color: Colors.bg,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.bold,
  },
  unlockConfirmation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    marginTop: 2,
  },
  unlockConfirmationText: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
  },
});
