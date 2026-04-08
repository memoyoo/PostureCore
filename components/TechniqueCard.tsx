import React, { memo, useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { Technique } from '@/data/techniques';
import TimerWidget from './TimerWidget';
import { safeImpact } from '@/utils/haptics';

interface TechniqueCardProps {
  technique: Technique;
  isCompleted: boolean;
  isLocked?: boolean;       // kept for API compat but ignored
  daysUntilUnlock?: number;  // kept for API compat but ignored
  selectionReason?: string;
  onToggle: () => void;
}

function TechniqueCard({
  technique,
  isCompleted,
  selectionReason,
  onToggle,
}: TechniqueCardProps) {
  const [expanded, setExpanded] = useState(false);

  const handleToggle = useCallback(() => {
    safeImpact();
    onToggle();
  }, [onToggle]);

  const tierColor = useMemo(() => {
    if (technique.tier === 'beginner') return Colors.accent;
    if (technique.tier === 'intermediate') return Colors.amber;
    return Colors.red;
  }, [technique.tier]);

  const toggleExpanded = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);

  const hasPrereqs = (technique.prerequisites ?? []).length > 0;

  return (
    <Pressable
      style={styles.card}
      onPress={toggleExpanded}
    >
      <View style={styles.header}>
        <Pressable
          style={[
            styles.checkbox,
            isCompleted && styles.checkboxDone,
          ]}
          onPress={handleToggle}
          hitSlop={8}
        >
          {isCompleted && <Ionicons name="checkmark" size={16} color={Colors.bg} />}
        </Pressable>

        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <Text style={[styles.name, isCompleted && styles.nameCompleted]} numberOfLines={1}>
              {technique.name}
            </Text>
            {hasPrereqs && (
              <Text style={styles.prereqBadge}>⚠️</Text>
            )}
            <View style={[styles.tierBadge, { backgroundColor: tierColor + '22' }]}>
              <Text style={[styles.tierText, { color: tierColor }]}>
                {technique.tier}
              </Text>
            </View>
          </View>
          <Text style={styles.desc} numberOfLines={2}>
            {technique.shortDescription}
          </Text>
        </View>

        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={Colors.textMuted}
        />
      </View>

      {expanded && (
        <View style={styles.expandedContent}>
          {selectionReason ? (
            <View style={styles.reasonBox}>
              <Text style={styles.reasonLabel}>Why this is in your protocol</Text>
              <Text style={styles.reasonText}>{selectionReason}</Text>
            </View>
          ) : null}

          {technique.instructions.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <Text style={styles.stepNumber}>{i + 1}</Text>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}

          {technique.isTimed && technique.durationSeconds && (
            <TimerWidget
              durationSeconds={technique.durationSeconds}
              breathingPattern={technique.breathingPattern}
              onComplete={!isCompleted ? onToggle : undefined}
            />
          )}
        </View>
      )}
    </Pressable>
  );
}

export default memo(TechniqueCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  titleBlock: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  name: {
    color: Colors.text,
    fontSize: Font.size.md,
    fontWeight: Font.weight.semibold,
    flexShrink: 1,
  },
  nameCompleted: {
    color: Colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  prereqBadge: {
    fontSize: 12,
  },
  tierBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  tierText: {
    fontSize: Font.size.xs,
    fontWeight: Font.weight.medium,
    textTransform: 'capitalize',
  },
  desc: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    marginTop: 2,
  },
  expandedContent: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  reasonBox: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  reasonLabel: {
    color: Colors.accent,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  reasonText: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    marginTop: 2,
    lineHeight: 18,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  stepNumber: {
    color: Colors.accent,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.bold,
    width: 18,
  },
  stepText: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    flex: 1,
    lineHeight: 20,
  },
});
