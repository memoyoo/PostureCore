import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { getWeekDates, formatShortDay } from '@/utils/dates';

interface WeeklyChartProps {
  getCompletion: (date: string) => number;
}

export default function WeeklyChart({ getCompletion }: WeeklyChartProps) {
  const weekDates = useMemo(() => getWeekDates(), []);
  const completions = useMemo(
    () => weekDates.map((date) => getCompletion(date)),
    [getCompletion, weekDates]
  );
  const avg = useMemo(
    () => completions.reduce((sum, value) => sum + value, 0) / weekDates.length,
    [completions, weekDates.length]
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>This Week</Text>
        <Text style={styles.avg}>{Math.round(avg * 100)}% avg</Text>
      </View>
      <View style={styles.bars}>
        {weekDates.map((date, i) => {
          const pct = completions[i];
          return (
            <View key={date} style={styles.barCol}>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${Math.max(4, pct * 100)}%`,
                      backgroundColor: pct >= 1 ? Colors.accent : pct > 0 ? Colors.amber : Colors.border,
                    },
                  ]}
                />
              </View>
              <Text style={styles.dayLabel}>{formatShortDay(date)}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    color: Colors.text,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.semibold,
  },
  avg: {
    color: Colors.accent,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
  },
  bars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 120,
    gap: Spacing.sm,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
  },
  barTrack: {
    flex: 1,
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: Radius.sm,
  },
  dayLabel: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    marginTop: Spacing.xs,
  },
});
