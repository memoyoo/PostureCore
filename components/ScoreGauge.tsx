import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Colors, Font, Spacing } from '@/constants/theme';

interface ScoreGaugeProps {
  label: string;
  score: number;
  delay?: number;
  color?: string;
  size?: 'sm' | 'lg';
}

export default function ScoreGauge({
  label,
  score,
  delay = 0,
  color = Colors.accent,
  size = 'sm',
}: ScoreGaugeProps) {
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timeout = setTimeout(() => {
      Animated.timing(animValue, {
        toValue: score,
        duration: 1200,
        useNativeDriver: false,
      }).start();
    }, delay);
    return () => clearTimeout(timeout);
  }, [score, delay, animValue]);

  const isLarge = size === 'lg';
  const barHeight = isLarge ? 8 : 6;
  const width = animValue.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  const displayScore = animValue.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 100],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.container, isLarge && styles.containerLg]}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, isLarge && styles.labelLg]}>{label}</Text>
        <AnimatedNumber value={displayScore} style={[styles.score, { color }, isLarge && styles.scoreLg]} />
      </View>
      <View style={[styles.track, { height: barHeight }]}>
        <Animated.View
          style={[styles.fill, { width, backgroundColor: color, height: barHeight }]}
        />
      </View>
    </View>
  );
}

function AnimatedNumber({ value, style }: { value: Animated.AnimatedInterpolation<number>; style: any }) {
  const textRef = useRef<Text>(null);
  const currentValue = useRef(0);

  useEffect(() => {
    const listener = value.addListener(({ value: v }) => {
      currentValue.current = Math.round(v);
      if (textRef.current) {
        (textRef.current as any).setNativeProps?.({ text: `${Math.round(v)}` });
      }
    });
    return () => value.removeListener(listener);
  }, [value]);

  return (
    <Animated.Text ref={textRef} style={style}>
      {Math.round(currentValue.current)}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  containerLg: {
    marginBottom: Spacing.lg,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.medium,
  },
  labelLg: {
    fontSize: Font.size.md,
    color: Colors.text,
  },
  score: {
    fontSize: Font.size.sm,
    fontWeight: Font.weight.bold,
    fontVariant: ['tabular-nums'],
  },
  scoreLg: {
    fontSize: Font.size.lg,
  },
  track: {
    backgroundColor: Colors.surface,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 4,
  },
});
