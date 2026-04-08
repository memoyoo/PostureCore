import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
  Dimensions,
  ScrollView,
  Linking,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import {
  useSettingsStore,
  ExperienceLevel,
  defaultPersonalizationProfile,
  PersonalizationProfile,
  ProfileConstraint,
  ProfileLifestyle,
  ProfilePriorityBias,
  ProfileRoutineStyle,
  ProfileTimeline,
} from '@/stores/useSettingsStore';
import { useFaceScanStore } from '@/stores/useFaceScanStore';
import { generateProtocol } from '@/utils/generateProtocol';
import { createFaceScanBlueprint } from '@/utils/faceScanInsights';
import { defaultCompositionPresetId } from '@/data/composition-presets';
import { safeImpact } from '@/utils/haptics';
import FaceScanCamera from '@/components/FaceScanCamera';
import FaceScanResults from '@/components/FaceScanResults';
import type { FaceScanArea } from '@/data/techniques';
import type { FaceScanAnalysisMode, FaceScanScores } from '@/stores/useFaceScanStore';
import { useEntitlementStore } from '@/stores/useEntitlementStore';
import { useRouter } from 'expo-router';
import { EDUCATIONAL_DISCLAIMER, PRIVACY_POLICY_URL, TERMS_OF_SERVICE_URL } from '@/constants/legal';
import {
  CONSTRAINT_OPTIONS,
  LIFESTYLE_OPTIONS,
  PRIORITY_BIAS_OPTIONS,
  ROUTINE_STYLE_OPTIONS,
  TIMELINE_OPTIONS,
} from '@/constants/profileOptions';

const paywallRoute = '/paywall' as const;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TOTAL_STEPS = 13;

const GOAL_OPTIONS = [
  { id: 'jawline', emoji: '🦴', label: 'Jawline & Face' },
  { id: 'posture', emoji: '🧍', label: 'Posture & Height' },
  { id: 'breathing', emoji: '🫁', label: 'Breathing' },
  { id: 'skincare', emoji: '🧴', label: 'Skin Health' },
  { id: 'body_comp', emoji: '🏋️', label: 'Body Composition' },
  { id: 'hair', emoji: '💇', label: 'Hair & Grooming' },
  { id: 'sleep', emoji: '😴', label: 'Sleep' },
  { id: 'confidence', emoji: '🧠', label: 'Confidence' },
  { id: 'all', emoji: '⚡', label: 'Everything' },
];

const TIME_OPTIONS = [
  { minutes: 5, display: '5', label: 'min/day', desc: 'Quick hits. Consistency over volume.' },
  { minutes: 15, display: '15', label: 'min/day', desc: 'The sweet spot. Enough to move the needle.' },
  { minutes: 30, display: '30+', label: 'min/day', desc: 'Full protocol. You\'re serious.' },
];

const EXPERIENCE_OPTIONS: { level: ExperienceLevel; emoji: string; label: string; desc: string }[] = [
  { level: 'beginner', emoji: '🌱', label: 'Beginner', desc: 'Fresh. Let\'s build your foundation.' },
  { level: 'intermediate', emoji: '🌿', label: 'Intermediate', desc: 'You know the basics. Time to level up.' },
  { level: 'advanced', emoji: '🌳', label: 'Advanced', desc: 'You\'ve been in the trenches. Let\'s optimize.' },
];

const STEPS = {
  welcome: 0,
  goals: 1,
  faceScan: 2,
  time: 3,
  experience: 4,
  timeline: 5,
  constraints: 6,
  lifestyle: 7,
  routineStyle: 8,
  priorityBias: 9,
  scanResults: 10,
  valueBridge: 11,
  protocolPreview: 12,
} as const;

function AnimatedCard({
  selected,
  onPress,
  children,
  style,
  containerStyle,
}: {
  selected: boolean;
  onPress: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  return (
    <Pressable
      style={containerStyle}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.card,
          selected && styles.cardSelected,
          { transform: [{ scale: scaleAnim }] },
          style,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const addScan = useFaceScanStore((s) => s.addScan);
  const isPro = useEntitlementStore((s) => s.isPro);
  const setDevProOverride = useEntitlementStore((s) => s.setDevProOverride);

  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<string[]>([]);
  const [dailyTime, setDailyTime] = useState(15);
  const [experience, setExperience] = useState<ExperienceLevel>('beginner');
  const [scanScores, setScanScores] = useState<FaceScanScores | null>(null);
  const [scanAreas, setScanAreas] = useState<FaceScanArea[]>([]);
  const [scanMode, setScanMode] = useState<FaceScanAnalysisMode>('estimate');
  const [timeline, setTimeline] = useState<ProfileTimeline | null>(null);
  const [constraints, setConstraints] = useState<ProfileConstraint[]>([]);
  const [lifestyle, setLifestyle] = useState<ProfileLifestyle | null>(null);
  const [routineStyle, setRoutineStyle] = useState<ProfileRoutineStyle | null>(null);
  const [priorityBias, setPriorityBias] = useState<ProfilePriorityBias | null>(null);

  const profile = useMemo<PersonalizationProfile>(
    () => ({
      timeline: timeline ?? defaultPersonalizationProfile.timeline,
      constraints: constraints.length > 0 ? constraints : defaultPersonalizationProfile.constraints,
      lifestyle: lifestyle ?? defaultPersonalizationProfile.lifestyle,
      routineStyle: routineStyle ?? defaultPersonalizationProfile.routineStyle,
      priorityBias: priorityBias ?? defaultPersonalizationProfile.priorityBias,
    }),
    [constraints, lifestyle, priorityBias, routineStyle, timeline]
  );

  const slideAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (step === 0) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 2000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [step, pulseAnim]);

  const haptic = useCallback(() => {
    safeImpact();
  }, []);

  const openExternalLink = useCallback((url: string) => {
    void Linking.openURL(url);
  }, []);

  const animateToStep = useCallback((next: number) => {
    const direction = next > step ? 1 : -1;
    setStep(next);
    slideAnim.setValue(direction * SCREEN_WIDTH);

    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      speed: 14,
      bounciness: 3,
    }).start();

    Animated.timing(progressAnim, {
      toValue: next,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [step, slideAnim, progressAnim]);

  const toggleGoal = (id: string) => {
    haptic();
    if (id === 'all') {
      setGoals((prev) =>
        prev.includes('all') ? [] : GOAL_OPTIONS.map((g) => g.id)
      );
      return;
    }
    setGoals((prev) => {
      const next = prev.includes(id)
        ? prev.filter((g) => g !== id && g !== 'all')
        : [...prev.filter((g) => g !== 'all'), id];
      const individuals = GOAL_OPTIONS.filter((g) => g.id !== 'all').map((g) => g.id);
      if (individuals.every((g) => next.includes(g))) {
        return [...next, 'all'];
      }
      return next;
    });
  };

  const toggleConstraint = useCallback((id: ProfileConstraint) => {
    haptic();

    setConstraints((prev) => {
      if (id === 'none') {
        return prev.includes('none') ? ['prefer_not'] : ['none'];
      }

      if (id === 'prefer_not') {
        return ['prefer_not'];
      }

      const withoutSpecial = prev.filter((item) => item !== 'none' && item !== 'prefer_not');
      const has = withoutSpecial.includes(id);
      const next = has
        ? withoutSpecial.filter((item) => item !== id)
        : [...withoutSpecial, id];

      return next.length > 0 ? next : ['prefer_not'];
    });
  }, [haptic]);

  const handleFaceScanComplete = useCallback((result: {
    photoUri: string;
    scores: FaceScanScores;
    areas: FaceScanArea[];
    analysisMode: FaceScanAnalysisMode;
  }) => {
    setScanScores(result.scores);
    setScanAreas(result.areas);
    setScanMode(result.analysisMode);

    const blueprint = createFaceScanBlueprint(
      result.scores,
      result.areas,
      result.analysisMode
    );

    // Save to store
    addScan({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      scores: result.scores,
      areas: result.areas,
      analysisMode: result.analysisMode,
      blueprint,
    });

    // Advance to next step
    animateToStep(step + 1);
  }, [addScan, animateToStep, step]);

  const handleFaceScanSkip = useCallback(() => {
    animateToStep(step + 1);
  }, [animateToStep, step]);

  const handleOpenPaywall = useCallback(() => {
    if (__DEV__) {
      setDevProOverride(true);
      animateToStep(step + 1);
      return;
    }
    router.push(paywallRoute);
  }, [animateToStep, router, setDevProOverride, step]);

  const handleNext = () => {
    haptic();

    if (step === TOTAL_STEPS - 1) {
      completeOnboarding(
        goals,
        dailyTime,
        experience,
        profile,
        isPro && scanAreas.length > 0 ? scanAreas : undefined
      );
      return;
    }

    if (step < TOTAL_STEPS - 1) {
      animateToStep(step + 1);
    }
  };

  const handleBack = () => {
    haptic();
    if (step > 0) animateToStep(step - 1);
  };

  const canProceed =
    step === STEPS.welcome ? true :
    step === STEPS.goals ? goals.length > 0 :
    step === STEPS.faceScan ? true :
    step === STEPS.timeline ? timeline !== null :
    step === STEPS.constraints ? constraints.length > 0 :
    step === STEPS.lifestyle ? lifestyle !== null :
    step === STEPS.routineStyle ? routineStyle !== null :
    step === STEPS.priorityBias ? priorityBias !== null :
    true;

  // Steps 2 (face scan) has its own nav — hide the default next button
  const showDefaultNav = step !== STEPS.faceScan;

  const buttonLabel =
    step === STEPS.welcome ? 'Begin' :
    step === STEPS.valueBridge ? 'Continue with Free Plan' :
    step === TOTAL_STEPS - 1 ? "Let's Go" :
    'Continue';

  const shouldShowAllGoalActive = useMemo(() => goals.includes('all'), [goals]);

  const protocolTechniques = useMemo(
    () =>
      generateProtocol(
        goals.length > 0 ? goals : ['all'],
        dailyTime,
        experience,
        defaultCompositionPresetId,
        isPro ? scanAreas : [],
        profile
      ).slice(0, 8),
    [dailyTime, experience, goals, isPro, profile, scanAreas]
  );

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, TOTAL_STEPS - 1],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  const hasScanResult = !!scanScores;
  const selectedGoals = goals.length > 0 ? goals : ['all'];
  const progressStep = Math.max(0, step - 1);

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + Spacing.lg }]}>
      {step > 0 && (
        <View style={styles.progressContainer}>
          <Text style={styles.progressLabel}>Step {progressStep + 1} of {TOTAL_STEPS - 1}</Text>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>
        </View>
      )}

      <Animated.View
        style={[
          styles.content,
          step > 0 && step !== 2 && { transform: [{ translateX: slideAnim }] },
        ]}
      >
        {/* Step 0: Welcome */}
        {step === STEPS.welcome && (
          <View style={styles.welcomeContainer}>
            <LinearGradient
              colors={['rgba(0,229,160,0.12)', 'transparent', 'transparent']}
              style={StyleSheet.absoluteFill}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 0.6 }}
            />
            <View style={styles.welcomeContent}>
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <View style={styles.glowDot} />
              </Animated.View>
              <Text style={styles.heroTitle}>
                Your face is a{'\n'}muscle system.
              </Text>
              <Text style={styles.heroSubtitle}>
                Every breath, every swallow, every posture rep{'\n'}is reshaping you.
              </Text>
            </View>
          </View>
        )}

        {/* Step 1: Goals (expanded, 2-column grid) */}
        {step === STEPS.goals && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.stepTitle}>What are you{'\n'}building?</Text>
            <Text style={styles.stepSubtitle}>Select all that apply</Text>
            <View style={styles.goalsGrid}>
              {GOAL_OPTIONS.map((opt) => {
                const selected = opt.id === 'all' ? shouldShowAllGoalActive : goals.includes(opt.id);
                return (
                  <AnimatedCard
                    key={opt.id}
                    selected={selected}
                    onPress={() => toggleGoal(opt.id)}
                    containerStyle={[
                      styles.goalCardContainer,
                      opt.id === 'all' && styles.goalCardContainerFull,
                    ]}
                    style={[
                      styles.goalCard,
                      opt.id === 'all' && styles.goalCardFull,
                    ]}
                  >
                    <Text style={styles.goalEmoji}>{opt.emoji}</Text>
                    <Text
                      style={[styles.goalLabel, selected && styles.cardLabelSelected]}
                      numberOfLines={2}
                      ellipsizeMode="tail"
                    >
                      {opt.label}
                    </Text>
                  </AnimatedCard>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* Step 2: Face Scan */}
        {step === STEPS.faceScan && (
          <View style={styles.scanStepContainer}>
            <View style={styles.scanNoticeCard}>
              <Text style={styles.scanNoticeTitle}>Before you scan</Text>
              <Text style={styles.scanNoticeText}>
                Your scan creates educational face-structure insights to personalize your in-app routine.
              </Text>
              <Text style={styles.scanNoticeText}>
                This feature is not medical diagnosis, treatment, or professional advice.
              </Text>
              <Text style={styles.scanNoticeText}>
                You can skip now and scan later in Settings.
              </Text>
              <View style={styles.scanLinksRow}>
                <Pressable onPress={() => openExternalLink(PRIVACY_POLICY_URL)}>
                  <Text style={styles.scanLegalLinkButton} accessibilityRole="link">Privacy Policy</Text>
                </Pressable>
                <Text style={styles.scanLegalDivider}>•</Text>
                <Pressable onPress={() => openExternalLink(TERMS_OF_SERVICE_URL)}>
                  <Text style={styles.scanLegalLinkButton} accessibilityRole="link">Terms of Service</Text>
                </Pressable>
              </View>
            </View>
            <FaceScanCamera
              onComplete={handleFaceScanComplete}
              onSkip={handleFaceScanSkip}
            />
          </View>
        )}

        {/* Step 3: Time */}
        {step === STEPS.time && (
          <>
            <Text style={styles.stepTitle}>How much time{'\n'}can you commit?</Text>
            <Text style={styles.stepSubtitle}>You can always adjust later</Text>
            <View style={styles.timeGrid}>
              {TIME_OPTIONS.map((opt) => {
                const selected = dailyTime === opt.minutes;
                return (
                  <AnimatedCard
                    key={opt.minutes}
                    selected={selected}
                    onPress={() => { haptic(); setDailyTime(opt.minutes); }}
                    style={styles.timeCard}
                  >
                    <Text style={[styles.timeNumber, selected && styles.timeNumberSelected]}>
                      {opt.display}
                    </Text>
                    <Text style={[styles.timeLabel, selected && styles.timeLabelSelected]}>
                      {opt.label}
                    </Text>
                    <Text style={styles.timeDesc}>{opt.desc}</Text>
                  </AnimatedCard>
                );
              })}
            </View>
          </>
        )}

        {/* Step 4: Experience */}
        {step === STEPS.experience && (
          <>
            <Text style={styles.stepTitle}>How deep{'\n'}are you?</Text>
            <Text style={styles.stepSubtitle}>This shapes your protocol</Text>
            <View style={styles.optionsGrid}>
              {EXPERIENCE_OPTIONS.map((opt) => {
                const selected = experience === opt.level;
                return (
                  <AnimatedCard
                    key={opt.level}
                    selected={selected}
                    onPress={() => { haptic(); setExperience(opt.level); }}
                  >
                    <View style={styles.expRow}>
                      <Text style={styles.expEmoji}>{opt.emoji}</Text>
                      <View style={styles.expTextBlock}>
                        <Text style={[styles.cardLabel, selected && styles.cardLabelSelected]}>
                          {opt.label}
                        </Text>
                        <Text style={styles.expDesc}>{opt.desc}</Text>
                      </View>
                    </View>
                  </AnimatedCard>
                );
              })}
            </View>
          </>
        )}

        {/* Step 5: Timeline */}
        {step === STEPS.timeline && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.stepTitle}>Your timeline?</Text>
            <Text style={styles.stepSubtitle}>This helps tune progression and expected pace</Text>
            <View style={styles.optionsGrid}>
              {TIMELINE_OPTIONS.map((opt) => {
                const selected = timeline === opt.id;
                return (
                  <AnimatedCard
                    key={opt.id}
                    selected={selected}
                    onPress={() => {
                      haptic();
                      setTimeline(opt.id);
                    }}
                  >
                    <View style={styles.expRow}>
                      <Text style={styles.expEmoji}>{opt.emoji}</Text>
                      <View style={styles.expTextBlock}>
                        <Text style={[styles.cardLabel, selected && styles.cardLabelSelected]}>
                          {opt.label}
                        </Text>
                        <Text style={styles.expDesc}>{opt.desc}</Text>
                      </View>
                    </View>
                  </AnimatedCard>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* Step 6: Constraints */}
        {step === STEPS.constraints && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.stepTitle}>Any constraints?</Text>
            <Text style={styles.stepSubtitle}>Pick all that apply (or choose none)</Text>
            <View style={styles.optionsGrid}>
              {CONSTRAINT_OPTIONS.map((opt) => {
                const selected = constraints.includes(opt.id);
                return (
                  <AnimatedCard
                    key={opt.id}
                    selected={selected}
                    onPress={() => toggleConstraint(opt.id)}
                  >
                    <View style={styles.expRow}>
                      <Text style={styles.expEmoji}>{opt.emoji}</Text>
                      <View style={styles.expTextBlock}>
                        <Text style={[styles.cardLabel, selected && styles.cardLabelSelected]}>
                          {opt.label}
                        </Text>
                        <Text style={styles.expDesc}>{opt.desc}</Text>
                      </View>
                    </View>
                  </AnimatedCard>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* Step 7: Lifestyle */}
        {step === STEPS.lifestyle && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.stepTitle}>Daily lifestyle?</Text>
            <Text style={styles.stepSubtitle}>We tune posture and recovery load from this</Text>
            <View style={styles.optionsGrid}>
              {LIFESTYLE_OPTIONS.map((opt) => {
                const selected = lifestyle === opt.id;
                return (
                  <AnimatedCard
                    key={opt.id}
                    selected={selected}
                    onPress={() => {
                      haptic();
                      setLifestyle(opt.id);
                    }}
                  >
                    <View style={styles.expRow}>
                      <Text style={styles.expEmoji}>{opt.emoji}</Text>
                      <View style={styles.expTextBlock}>
                        <Text style={[styles.cardLabel, selected && styles.cardLabelSelected]}>
                          {opt.label}
                        </Text>
                        <Text style={styles.expDesc}>{opt.desc}</Text>
                      </View>
                    </View>
                  </AnimatedCard>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* Step 8: Routine style */}
        {step === STEPS.routineStyle && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.stepTitle}>Routine style?</Text>
            <Text style={styles.stepSubtitle}>Tell us how you actually like to train</Text>
            <View style={styles.optionsGrid}>
              {ROUTINE_STYLE_OPTIONS.map((opt) => {
                const selected = routineStyle === opt.id;
                return (
                  <AnimatedCard
                    key={opt.id}
                    selected={selected}
                    onPress={() => {
                      haptic();
                      setRoutineStyle(opt.id);
                    }}
                  >
                    <View style={styles.expRow}>
                      <Text style={styles.expEmoji}>{opt.emoji}</Text>
                      <View style={styles.expTextBlock}>
                        <Text style={[styles.cardLabel, selected && styles.cardLabelSelected]}>
                          {opt.label}
                        </Text>
                        <Text style={styles.expDesc}>{opt.desc}</Text>
                      </View>
                    </View>
                  </AnimatedCard>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* Step 9: Priority bias */}
        {step === STEPS.priorityBias && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.stepTitle}>What matters most?</Text>
            <Text style={styles.stepSubtitle}>This sets your recommendation bias</Text>
            <View style={styles.optionsGrid}>
              {PRIORITY_BIAS_OPTIONS.map((opt) => {
                const selected = priorityBias === opt.id;
                return (
                  <AnimatedCard
                    key={opt.id}
                    selected={selected}
                    onPress={() => {
                      haptic();
                      setPriorityBias(opt.id);
                    }}
                  >
                    <View style={styles.expRow}>
                      <Text style={styles.expEmoji}>{opt.emoji}</Text>
                      <View style={styles.expTextBlock}>
                        <Text style={[styles.cardLabel, selected && styles.cardLabelSelected]}>
                          {opt.label}
                        </Text>
                        <Text style={styles.expDesc}>{opt.desc}</Text>
                      </View>
                    </View>
                  </AnimatedCard>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* Step 10: Scan Results (or skip acknowledgment) */}
        {step === STEPS.scanResults && (
          <ScrollView showsVerticalScrollIndicator={false}>
            {scanScores ? (
              <>
                <Text style={styles.stepTitle}>Your Analysis</Text>
                <Text style={styles.stepSubtitle}>Educational scan preview</Text>
                <FaceScanResults
                  scores={scanScores}
                  areas={scanAreas}
                  analysisMode={scanMode}
                  compact
                  mode="teaser"
                />
                <Text style={styles.scanTeaserText}>
                  Unlock Pro to get your complete scan-driven personalized plan.
                </Text>
              </>
            ) : (
              <View style={styles.noScanContainer}>
                <Text style={styles.stepTitle}>No scan yet</Text>
                <Text style={styles.stepSubtitle}>
                  You can scan anytime from Settings to get personalized recommendations.
                </Text>
                <View style={styles.noScanCard}>
                  <Text style={styles.noScanText}>
                    Your protocol will be built from your goals and experience level.
                    Adding a face scan later will further refine your routine.
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>
        )}

        {/* Step 11: Value bridge before paywall */}
        {step === STEPS.valueBridge && !isPro && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.stepTitle}>Unlock your full personalization</Text>
            <Text style={styles.stepSubtitle}>Turn your scan into a complete action plan</Text>
            <View style={styles.valueCard}>
              <Text style={styles.valueItem}>• Full scan-driven protocol tailored to your focus areas</Text>
              <Text style={styles.valueItem}>• Structured morning and evening implementation plan</Text>
              <Text style={styles.valueItem}>• Priority recommendations and deeper educational guidance</Text>
              <Text style={styles.valueItem}>• Ongoing optimization as your inputs evolve</Text>
            </View>
            <Pressable style={styles.unlockBtn} onPress={handleOpenPaywall}>
              <Text style={styles.unlockBtnText}>Continue to Pro Options</Text>
            </Pressable>
            <Text style={styles.disclaimerText}>{EDUCATIONAL_DISCLAIMER}</Text>
          </ScrollView>
        )}

        {step === STEPS.valueBridge && isPro && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.stepTitle}>Pro unlocked</Text>
            <Text style={styles.stepSubtitle}>Full personalization is active for your account</Text>
            <View style={styles.valueCard}>
              <Text style={styles.valueItem}>• Full Face Blueprint is now available in Settings</Text>
              <Text style={styles.valueItem}>• Your protocol uses scan + profile-fit weighting</Text>
              <Text style={styles.valueItem}>• You can retake scans anytime to update priorities</Text>
            </View>
            <Text style={styles.disclaimerText}>{EDUCATIONAL_DISCLAIMER}</Text>
          </ScrollView>
        )}

        {/* Step 12: Protocol Preview */}
        {step === STEPS.protocolPreview && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.stepTitle}>Your Protocol</Text>
            <Text style={styles.stepSubtitle}>Built for you</Text>
            <Text style={styles.protocolIntro}>
              {isPro && hasScanResult
                ? 'Based on your scan results and goals, here\'s your personalized protocol...'
                : 'Based on your goals, here\'s what we\'re building...'}
            </Text>
            <View style={styles.protocolList}>
              {protocolTechniques.map((tech, i) => (
                <View key={tech.id} style={styles.protocolItem}>
                  <View style={styles.protocolNumber}>
                    <Text style={styles.protocolNumberText}>{i + 1}</Text>
                  </View>
                  <View style={styles.protocolTextBlock}>
                    <Text style={styles.protocolName}>{tech.name}</Text>
                    <Text style={styles.protocolDesc}>{tech.shortDescription}</Text>
                  </View>
                </View>
              ))}
            </View>
            <Text style={styles.disclaimerText}>{EDUCATIONAL_DISCLAIMER}</Text>
            <View style={styles.profileSummaryCard}>
              <Text style={styles.profileSummaryTitle}>Profile inputs used</Text>
              <Text style={styles.profileSummaryLine}>Goals: {selectedGoals.join(', ').replace(/_/g, ' ')}</Text>
              <Text style={styles.profileSummaryLine}>Scan mode: {scanMode === 'live' ? 'live analysis' : 'estimate mode'}</Text>
              <Text style={styles.profileSummaryLine}>Timeline: {(timeline ?? 'prefer_not').replace(/_/g, ' ')}</Text>
              <Text style={styles.profileSummaryLine}>Lifestyle: {(lifestyle ?? 'prefer_not').replace(/_/g, ' ')}</Text>
              <Text style={styles.profileSummaryLine}>Routine style: {(routineStyle ?? 'prefer_not').replace(/_/g, ' ')}</Text>
              <Text style={styles.profileSummaryLine}>Priority bias: {(priorityBias ?? 'prefer_not').replace(/_/g, ' ')}</Text>
            </View>
            <View style={styles.scanLinksRow}>
              <Pressable onPress={() => openExternalLink(PRIVACY_POLICY_URL)}>
                <Text style={styles.scanLegalLinkButton} accessibilityRole="link">Privacy Policy</Text>
              </Pressable>
              <Text style={styles.scanLegalDivider}>•</Text>
              <Pressable onPress={() => openExternalLink(TERMS_OF_SERVICE_URL)}>
                <Text style={styles.scanLegalLinkButton} accessibilityRole="link">Terms of Service</Text>
              </Pressable>
            </View>
          </ScrollView>
        )}
      </Animated.View>

      {/* Bottom nav — hidden during face scan step */}
      {showDefaultNav && (
        <View style={styles.bottomRow}>
          {step > 0 ? (
            <Pressable style={styles.backBtn} onPress={handleBack}>
              <Text style={styles.backBtnText}>Back</Text>
            </Pressable>
          ) : (
            <View />
          )}
          <Pressable
            style={[
              styles.nextBtn,
              !canProceed && styles.nextBtnDisabled,
              step === 0 && styles.beginBtn,
              step === TOTAL_STEPS - 1 && styles.letsGoBtn,
            ]}
            onPress={handleNext}
            disabled={!canProceed}
          >
            <Text style={[styles.nextBtnText, !canProceed && styles.nextBtnTextDisabled]}>
              {buttonLabel}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing.lg,
  },
  progressContainer: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  progressLabel: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    marginBottom: 6,
    textAlign: 'right',
  },
  progressTrack: {
    height: 3,
    backgroundColor: Colors.surface,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 2,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },

  // Welcome
  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeContent: {
    alignItems: 'center',
  },
  glowDot: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,229,160,0.15)',
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(0,229,160,0.3)',
  },
  heroTitle: {
    color: Colors.white,
    fontSize: 38,
    fontWeight: Font.weight.bold,
    textAlign: 'center',
    lineHeight: 46,
    letterSpacing: -0.5,
    marginBottom: Spacing.md,
  },
  heroSubtitle: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    textAlign: 'center',
    lineHeight: 22,
  },

  // Step titles
  stepTitle: {
    color: Colors.white,
    fontSize: 36,
    fontWeight: Font.weight.bold,
    lineHeight: 44,
    letterSpacing: -0.5,
    marginBottom: Spacing.sm,
  },
  stepSubtitle: {
    color: Colors.textSecondary,
    fontSize: Font.size.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.xl,
  },

  // Goals grid (2-column)
  goalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  goalCardContainer: {
    width: '48.5%',
    marginBottom: Spacing.sm,
  },
  goalCardContainerFull: {
    width: '100%',
  },
  goalCard: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
  },
  goalCardFull: {
    minHeight: 104,
    paddingVertical: Spacing.md + 4,
  },
  goalEmoji: {
    fontSize: 26,
  },
  goalLabel: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.medium,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: Spacing.xs,
  },

  // Standard cards
  optionsGrid: {
    gap: Spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    paddingVertical: Spacing.md + 2,
    borderWidth: 1,
    borderColor: Colors.border,
    borderTopColor: 'rgba(255,255,255,0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  cardSelected: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(0, 229, 160, 0.08)',
    borderTopColor: 'rgba(0, 229, 160, 0.4)',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  cardLabel: {
    color: Colors.textSecondary,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.medium,
  },
  cardLabelSelected: {
    color: Colors.text,
  },

  // Time cards
  timeGrid: {
    gap: Spacing.md,
  },
  timeCard: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    gap: Spacing.xs,
  },
  timeNumber: {
    fontSize: 52,
    fontWeight: Font.weight.bold,
    color: Colors.textSecondary,
    lineHeight: 58,
  },
  timeNumberSelected: {
    color: Colors.accent,
  },
  timeLabel: {
    fontSize: Font.size.sm,
    fontWeight: Font.weight.semibold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  timeLabelSelected: {
    color: Colors.accent,
  },
  timeDesc: {
    fontSize: Font.size.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },

  // Experience
  expRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  expEmoji: {
    fontSize: 28,
  },
  expTextBlock: {
    flex: 1,
  },
  expDesc: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    marginTop: 2,
  },

  scanStepContainer: {
    flex: 1,
  },
  scanNoticeCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  scanNoticeTitle: {
    color: Colors.text,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
    marginBottom: Spacing.xs,
  },
  scanNoticeText: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    lineHeight: 19,
    marginBottom: 6,
  },
  scanLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 2,
  },
  scanLegalLinkButton: {
    color: Colors.textSecondary,
    fontSize: Font.size.xs,
    textDecorationLine: 'underline',
  },
  scanLegalDivider: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
  },
  scanTeaserText: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    lineHeight: 19,
    marginTop: Spacing.sm,
  },
  valueCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    borderTopColor: 'rgba(255,255,255,0.06)',
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  valueItem: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    lineHeight: 20,
  },
  unlockBtn: {
    backgroundColor: Colors.accent,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
  },
  unlockBtnText: {
    color: Colors.bg,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
  },
  disclaimerText: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    lineHeight: 16,
    marginTop: Spacing.md,
  },

  // No scan state
  noScanContainer: {},
  noScanCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  noScanText: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    lineHeight: 22,
  },

  // Protocol preview
  protocolIntro: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    marginBottom: Spacing.lg,
    lineHeight: 22,
  },
  protocolList: {
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  protocolItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  protocolNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  protocolNumberText: {
    color: Colors.accent,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
  },
  protocolTextBlock: {
    flex: 1,
  },
  protocolName: {
    color: Colors.text,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.semibold,
    marginBottom: 2,
  },
  protocolDesc: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    lineHeight: 18,
  },
  profileSummaryCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    gap: 6,
  },
  profileSummaryTitle: {
    color: Colors.text,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.bold,
    marginBottom: 2,
  },
  profileSummaryLine: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    textTransform: 'capitalize',
  },

  // Bottom navigation
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
  },
  backBtn: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  backBtnText: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    fontWeight: Font.weight.medium,
  },
  nextBtn: {
    backgroundColor: Colors.accent,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
  },
  nextBtnDisabled: {
    backgroundColor: Colors.surface,
  },
  beginBtn: {
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md + 2,
  },
  letsGoBtn: {
    flex: 1,
    marginLeft: Spacing.md,
    alignItems: 'center',
    paddingVertical: Spacing.md + 4,
  },
  nextBtnText: {
    color: Colors.bg,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
    textAlign: 'center',
  },
  nextBtnTextDisabled: {
    color: Colors.textMuted,
  },
});
