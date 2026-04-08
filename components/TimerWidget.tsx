import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { BreathingPattern } from '@/data/techniques';
import { safeImpact, safeNotification } from '@/utils/haptics';

const DEFAULT_BREATH_SCALE = 0.6;

interface TimerWidgetProps {
  durationSeconds: number;
  breathingPattern?: BreathingPattern;
  onComplete?: () => void;
}

type Phase = 'inhale' | 'hold' | 'exhale' | 'holdAfterExhale';
const PHASE_LABELS: Record<Phase, string> = {
  inhale: 'Breathe In',
  hold: 'Hold',
  exhale: 'Breathe Out',
  holdAfterExhale: 'Hold',
};

export default function TimerWidget({ durationSeconds, breathingPattern, onComplete }: TimerWidgetProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [remaining, setRemaining] = useState(durationSeconds);
  const [phase, setPhase] = useState<Phase>('inhale');
  const [phaseRemaining, setPhaseRemaining] = useState(0);
  const [currentCycle, setCurrentCycle] = useState(1);
  const breathScale = useRef(new Animated.Value(DEFAULT_BREATH_SCALE)).current;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phaseRef = useRef<Phase>('inhale');

  const isBreathing = !!breathingPattern;

  const effectiveDuration = Math.max(1, durationSeconds);

  const breathPhaseOrder = useMemo<Phase[]>(
    () => ['inhale', 'hold', 'exhale', 'holdAfterExhale'],
    []
  );

  const getPhaseSeconds = useCallback((p: Phase): number => {
    if (!breathingPattern) return 0;
    switch (p) {
      case 'inhale': return breathingPattern.inhale;
      case 'hold': return breathingPattern.hold;
      case 'exhale': return breathingPattern.exhale;
      case 'holdAfterExhale': return breathingPattern.holdAfterExhale ?? 0;
    }
  }, [breathingPattern]);

  const getNextPhase = useCallback((current: Phase): Phase => {
    if (!breathingPattern) return 'inhale';
    const idx = breathPhaseOrder.indexOf(current);
    for (let i = 1; i <= breathPhaseOrder.length; i++) {
      const next = breathPhaseOrder[(idx + i) % breathPhaseOrder.length];
      if (getPhaseSeconds(next) > 0) return next;
    }
    return 'inhale';
  }, [breathingPattern, breathPhaseOrder, getPhaseSeconds]);

  const animateBreath = useCallback((p: Phase, dur: number) => {
    const toVal = p === 'inhale' ? 1 : p === 'exhale' ? 0.6 : undefined;
    if (toVal !== undefined) {
      Animated.timing(breathScale, {
        toValue: toVal,
        duration: dur * 1000,
        useNativeDriver: true,
      }).start();
    }
  }, [breathScale]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    setRemaining(effectiveDuration);
  }, [effectiveDuration]);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          safeNotification();
          onComplete?.();
          return 0;
        }
        return prev - 1;
      });

      if (isBreathing) {
        setPhaseRemaining((prev) => {
          if (prev <= 1) {
            const nextPhase = getNextPhase(phaseRef.current);
            const nextDur = getPhaseSeconds(nextPhase);
            setPhase(nextPhase);
            animateBreath(nextPhase, nextDur);
            safeImpact();

            if (nextPhase === 'inhale') {
              setCurrentCycle((c) => c + 1);
            }
            return nextDur;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, isBreathing, getNextPhase, getPhaseSeconds, animateBreath, onComplete]);

  const toggleTimer = () => {
    if (!isRunning && remaining === 0) {
      reset();
      return;
    }
    if (!isRunning && isBreathing) {
      const dur = getPhaseSeconds('inhale');
      setPhase('inhale');
      setPhaseRemaining(dur);
      setCurrentCycle(1);
      animateBreath('inhale', dur);
    }
    setIsRunning(!isRunning);
    safeImpact();
  };

  const reset = () => {
    setIsRunning(false);
    setRemaining(durationSeconds);
    setPhase('inhale');
    setPhaseRemaining(0);
    setCurrentCycle(1);
    breathScale.setValue(DEFAULT_BREATH_SCALE);
    phaseRef.current = 'inhale';
  };

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const progress = 1 - remaining / effectiveDuration;

  return (
    <View style={styles.container}>
      {isBreathing && isRunning && (
        <View style={styles.breathContainer}>
          <Animated.View
            style={[
              styles.breathCircle,
              { transform: [{ scale: breathScale }] },
            ]}
          />
          <Text style={styles.phaseLabel}>{PHASE_LABELS[phase]}</Text>
          <Text style={styles.phaseTimer}>{phaseRemaining}s</Text>
          {breathingPattern && (
            <Text style={styles.cycleLabel}>
              Cycle {currentCycle}/{breathingPattern.cycles}
            </Text>
          )}
        </View>
      )}

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.controls}>
        <Text style={styles.timeText}>
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </Text>

        <View style={styles.buttons}>
          <Pressable style={styles.btn} onPress={toggleTimer}>
            <Ionicons
              name={remaining === 0 ? 'refresh' : isRunning ? 'pause' : 'play'}
              size={24}
              color={Colors.bg}
            />
          </Pressable>
          {(isRunning || remaining < durationSeconds) && remaining > 0 && (
            <Pressable style={[styles.btn, styles.btnSecondary]} onPress={reset}>
              <Ionicons name="refresh" size={20} color={Colors.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.sm,
  },
  breathContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  breathCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.accentDim,
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  phaseLabel: {
    color: Colors.accent,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.semibold,
    marginTop: Spacing.md,
  },
  phaseTimer: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    marginTop: Spacing.xs,
  },
  cycleLabel: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    marginTop: Spacing.xs,
  },
  progressBar: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 2,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  timeText: {
    color: Colors.text,
    fontSize: Font.size.xl,
    fontWeight: Font.weight.bold,
    fontVariant: ['tabular-nums'],
  },
  buttons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  btn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondary: {
    backgroundColor: Colors.surface,
  },
});
