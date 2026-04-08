import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';

interface StreakBadgeProps {
  streak: number;
  bestStreak: number;
}

export default function StreakBadge({ streak, bestStreak }: StreakBadgeProps) {
  return (
    <View style={styles.container}>
      <View style={styles.mainStreak}>
        <Text style={styles.fireEmoji}>🔥</Text>
        <Text style={styles.streakNumber}>{streak}</Text>
        <Text style={styles.streakLabel}>day streak</Text>
      </View>
      {bestStreak > streak && (
        <Text style={styles.bestText}>Best: {bestStreak} days</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  mainStreak: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
  },
  fireEmoji: {
    fontSize: 28,
  },
  streakNumber: {
    color: Colors.amber,
    fontSize: Font.size.hero,
    fontWeight: Font.weight.bold,
    fontVariant: ['tabular-nums'],
  },
  streakLabel: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    fontWeight: Font.weight.medium,
  },
  bestText: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    marginTop: Spacing.xs,
  },
});
