import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { getMonthDates, getToday } from '@/utils/dates';

interface CalendarHeatmapProps {
  getCompletion: (date: string) => number;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function CalendarHeatmap({ getCompletion }: CalendarHeatmapProps) {
  const today = getToday();
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());

  const cells = useMemo(() => getMonthDates(year, month), [year, month]);

  const prev = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
  };
  const next = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
  };

  const getCellColor = (date: string | null) => {
    if (!date) return 'transparent';
    if (date > today) return Colors.surface;
    const pct = getCompletion(date);
    if (pct >= 1) return Colors.accent;
    if (pct > 0) return Colors.amber;
    return Colors.surface;
  };

  return (
    <View style={styles.container}>
      <View style={styles.nav}>
        <Pressable onPress={prev} hitSlop={12}>
          <Ionicons name="chevron-back" size={20} color={Colors.textSecondary} />
        </Pressable>
        <Text style={styles.monthLabel}>{MONTHS[month]} {year}</Text>
        <Pressable onPress={next} hitSlop={12}>
          <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.dayHeaders}>
        {DAYS.map((d, i) => (
          <Text key={i} style={styles.dayHeader}>{d}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((date, i) => (
          <View
            key={i}
            style={[
              styles.cell,
              { backgroundColor: getCellColor(date) },
              date === today && styles.cellToday,
            ]}
          >
            {date && (
              <Text style={[styles.cellText, date === today && styles.cellTextToday]}>
                {parseInt(date.split('-')[2])}
              </Text>
            )}
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.surface }]} />
          <Text style={styles.legendText}>None</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.amber }]} />
          <Text style={styles.legendText}>Partial</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.accent }]} />
          <Text style={styles.legendText}>Complete</Text>
        </View>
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
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  monthLabel: {
    color: Colors.text,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.semibold,
  },
  dayHeaders: {
    flexDirection: 'row',
    marginBottom: Spacing.xs,
  },
  dayHeader: {
    flex: 1,
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.medium,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
  },
  cellToday: {
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  cellText: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
  },
  cellTextToday: {
    color: Colors.accent,
    fontWeight: Font.weight.bold,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginTop: Spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
  },
});
