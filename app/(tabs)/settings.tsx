import React, { useEffect, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, Switch, StyleSheet, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import {
  ProfileConstraint,
  ProfileLifestyle,
  ProfilePriorityBias,
  ProfileRoutineStyle,
  ProfileTimeline,
  useSettingsStore,
} from '@/stores/useSettingsStore';
import { useProtocolStore } from '@/stores/useProtocolStore';
import { useFaceScanStore } from '@/stores/useFaceScanStore';
import { scheduleAllNotifications } from '@/utils/notifications';
import TimePicker from '@/components/TimePicker';
import FaceScanResults from '@/components/FaceScanResults';
import { useEntitlementStore } from '@/stores/useEntitlementStore';
import { EDUCATIONAL_DISCLAIMER, PRIVACY_POLICY_URL, TERMS_OF_SERVICE_URL } from '@/constants/legal';
import {
  CONSTRAINT_OPTIONS,
  LIFESTYLE_OPTIONS,
  PRIORITY_BIAS_OPTIONS,
  ROUTINE_STYLE_OPTIONS,
  TIMELINE_OPTIONS,
} from '@/constants/profileOptions';
import {
  compositionPresets,
  getCompositionPreset,
} from '@/data/composition-presets';
import { composeTechniques, composeArticles } from '@/data/packs';

const format12h = (hour: number, minute: number): string => {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:${String(minute).padStart(2, '0')} ${period}`;
};

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const settings = useSettingsStore();
  const { getDaysUsed } = useProtocolStore();
  const latestScan = useFaceScanStore((s) => s.latestScan);
  const clearScans = useFaceScanStore((s) => s.clearScans);
  const isPro = useEntitlementStore((s) => s.isPro);
  const setDevProOverride = useEntitlementStore((s) => s.setDevProOverride);
  const profile = settings.profile;
  const patchProfile = settings.patchProfile;
  const clearFaceScanData = settings.clearFaceScanData;
  const daysUsed = getDaysUsed();
  const activePreset = useMemo(
    () => getCompositionPreset(settings.compositionPresetId),
    [settings.compositionPresetId]
  );

  const presetTechniques = useMemo(
    () => (activePreset ? composeTechniques(activePreset.techniquePacks) : []),
    [activePreset]
  );

  const presetArticles = useMemo(
    () => (activePreset ? composeArticles(activePreset.articlePacks) : []),
    [activePreset]
  );

  useEffect(() => {
    scheduleAllNotifications({
      morningEnabled: settings.morningReminderEnabled,
      morningHour: settings.morningReminderTime.hour,
      morningMinute: settings.morningReminderTime.minute,
      eveningEnabled: settings.eveningReminderEnabled,
      eveningHour: settings.eveningReminderTime.hour,
      eveningMinute: settings.eveningReminderTime.minute,
      chewingEnabled: settings.chewingReminderEnabled,
      chewingHour: settings.chewingReminderTime.hour,
      chewingMinute: settings.chewingReminderTime.minute,
      postureChecksEnabled: settings.postureChecksEnabled,
      postureChecksPerDay: settings.postureChecksPerDay,
      lightReminderEnabled: settings.lightReminderEnabled,
      wakeHour: settings.wakeTime.hour,
      wakeMinute: settings.wakeTime.minute,
      blueLightEnabled: settings.blueLightAlertEnabled,
      sleepHour: settings.sleepTime.hour,
      sleepMinute: settings.sleepTime.minute,
    });
  }, [
    settings.morningReminderEnabled,
    settings.morningReminderTime,
    settings.eveningReminderEnabled,
    settings.eveningReminderTime,
    settings.chewingReminderEnabled,
    settings.chewingReminderTime,
    settings.postureChecksEnabled,
    settings.postureChecksPerDay,
    settings.lightReminderEnabled,
    settings.wakeTime,
    settings.blueLightAlertEnabled,
    settings.sleepTime,
  ]);

  const lightReminderTime = useMemo(() => {
    let hour = settings.wakeTime.hour;
    let minute = settings.wakeTime.minute + 15;
    if (minute >= 60) {
      hour += 1;
      minute -= 60;
    }
    return { hour, minute };
  }, [settings.wakeTime.hour, settings.wakeTime.minute]);

  const blueLightReminderTime = useMemo(() => {
    let hour = settings.sleepTime.hour - 2;
    if (hour < 0) hour += 24;
    return { hour, minute: settings.sleepTime.minute };
  }, [settings.sleepTime.hour, settings.sleepTime.minute]);

  const openExternalLink = useMemo(
    () => (url: string) => {
      void Linking.openURL(url);
    },
    []
  );

  const formatConstraintSummary = (value: ProfileConstraint[]) =>
    value
      .filter((item) => item !== 'prefer_not')
      .join(', ')
      .replace(/_/g, ' ') || 'prefer not to say';

  const profileChipCount =
    Number(profile.timeline !== 'prefer_not') +
    Number(profile.lifestyle !== 'prefer_not') +
    Number(profile.routineStyle !== 'prefer_not') +
    Number(profile.priorityBias !== 'prefer_not') +
    Number(!profile.constraints.includes('prefer_not'));

  const toggleConstraint = (id: ProfileConstraint) => {
    const prev = profile.constraints;

    if (id === 'none') {
      patchProfile({ constraints: prev.includes('none') ? ['prefer_not'] : ['none'] });
      return;
    }

    if (id === 'prefer_not') {
      patchProfile({ constraints: ['prefer_not'] });
      return;
    }

    const withoutSpecial = prev.filter((item) => item !== 'none' && item !== 'prefer_not');
    const has = withoutSpecial.includes(id);
    const next = has
      ? withoutSpecial.filter((item) => item !== id)
      : [...withoutSpecial, id];

    patchProfile({ constraints: next.length > 0 ? next : ['prefer_not'] });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>Settings</Text>

        {__DEV__ && (
          <>
            <Text style={styles.sectionLabel}>DEV</Text>
            <View style={styles.card}>
              <SettingToggle
                label="Unlock Pro (dev only)"
                value={isPro}
                onToggle={() => setDevProOverride(!isPro)}
              />
            </View>
          </>
        )}

        {/* Face Scan Profile */}
        <Text style={styles.sectionLabel}>FACE SCAN</Text>
        <View style={styles.card}>
          {latestScan ? (
            <>
              <FaceScanResults
                scores={latestScan.scores}
                areas={latestScan.areas}
                analysisMode={latestScan.analysisMode ?? 'live'}
                mode="full"
                blueprint={latestScan.blueprint}
              />
              <Pressable
                style={scanStyles.rescanBtn}
                onPress={() => router.push('/face-scan' as const)}
              >
                <Ionicons name="refresh-outline" size={16} color={Colors.accent} />
                <Text style={scanStyles.rescanText}>Retake Scan</Text>
              </Pressable>
              <Pressable style={scanStyles.deleteBtn} onPress={clearScans}>
                <Ionicons name="trash-outline" size={16} color={Colors.red} />
                <Text style={scanStyles.deleteText}>Delete Face Scan Data</Text>
              </Pressable>
              <Pressable
                style={scanStyles.deleteBtn}
                onPress={() => {
                  clearScans();
                  clearFaceScanData();
                }}
              >
                <Ionicons name="refresh-outline" size={16} color={Colors.red} />
                <Text style={scanStyles.deleteText}>Clear Scan + Profile Link</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              style={scanStyles.ctaContainer}
              onPress={() => router.push('/face-scan' as const)}
            >
              <Ionicons name="scan-outline" size={32} color={Colors.accent} />
              <Text style={scanStyles.ctaTitle}>Get Your Face Analysis</Text>
              <Text style={scanStyles.ctaDesc}>
                Scan your face to get a personalized score and unlock tailored protocol recommendations.
              </Text>
              <View style={scanStyles.ctaBtn}>
                <Text style={scanStyles.ctaBtnText}>Scan Now</Text>
              </View>
            </Pressable>
          )}
        </View>

        <Text style={styles.sectionLabel}>PROFILE FIT</Text>
        <View style={styles.card}>
          <Text style={styles.presetHelp}>Edit personalization inputs used by your daily protocol.</Text>

          <Text style={styles.profileSummaryText}>Current profile: {formatConstraintSummary(profile.constraints)}</Text>
          <Text style={styles.profileSummaryText}>Signals configured: {profileChipCount}/5</Text>

          <Text style={styles.profileLabel}>Timeline</Text>
          <View style={styles.chipWrap}>
            {TIMELINE_OPTIONS.map((option) => {
              const active = profile.timeline === option.id;
              return (
                <Pressable
                  key={option.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => patchProfile({ timeline: option.id as ProfileTimeline })}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.profileLabel}>Lifestyle</Text>
          <View style={styles.chipWrap}>
            {LIFESTYLE_OPTIONS.map((option) => {
              const active = profile.lifestyle === option.id;
              return (
                <Pressable
                  key={option.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => patchProfile({ lifestyle: option.id as ProfileLifestyle })}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.profileLabel}>Routine Style</Text>
          <View style={styles.chipWrap}>
            {ROUTINE_STYLE_OPTIONS.map((option) => {
              const active = profile.routineStyle === option.id;
              return (
                <Pressable
                  key={option.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => patchProfile({ routineStyle: option.id as ProfileRoutineStyle })}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.profileLabel}>Priority Bias</Text>
          <View style={styles.chipWrap}>
            {PRIORITY_BIAS_OPTIONS.map((option) => {
              const active = profile.priorityBias === option.id;
              return (
                <Pressable
                  key={option.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => patchProfile({ priorityBias: option.id as ProfilePriorityBias })}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.profileLabel}>Constraints</Text>
          <View style={styles.chipWrap}>
            {CONSTRAINT_OPTIONS.map((option) => {
              const active = profile.constraints.includes(option.id);
              return (
                <Pressable
                  key={option.id}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => toggleConstraint(option.id)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Notifications */}
        <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          <SettingToggle
            label="Morning Reminder"
            value={settings.morningReminderEnabled}
            onToggle={() => settings.toggleSetting('morningReminderEnabled')}
          />
          {settings.morningReminderEnabled && (
            <TimePicker
              label="Morning Time"
              hour={settings.morningReminderTime.hour}
              minute={settings.morningReminderTime.minute}
              onChange={settings.setMorningReminder}
            />
          )}

          <SettingToggle
            label="Evening Reminder"
            value={settings.eveningReminderEnabled}
            onToggle={() => settings.toggleSetting('eveningReminderEnabled')}
          />
          {settings.eveningReminderEnabled && (
            <TimePicker
              label="Evening Time"
              hour={settings.eveningReminderTime.hour}
              minute={settings.eveningReminderTime.minute}
              onChange={settings.setEveningReminder}
            />
          )}

          <SettingToggle
            label="Chewing Reminder"
            value={settings.chewingReminderEnabled}
            onToggle={() => settings.toggleSetting('chewingReminderEnabled')}
          />
          {settings.chewingReminderEnabled && (
            <TimePicker
              label="Chewing Time"
              hour={settings.chewingReminderTime.hour}
              minute={settings.chewingReminderTime.minute}
              onChange={settings.setChewingReminder}
            />
          )}

          <SettingToggle
            label="Random Posture Checks"
            value={settings.postureChecksEnabled}
            onToggle={() => settings.toggleSetting('postureChecksEnabled')}
          />
          {settings.postureChecksEnabled && (
            <View style={styles.infoRow}>
              <Ionicons name="information-circle-outline" size={16} color={Colors.textMuted} />
              <Text style={styles.infoText}>
                {settings.postureChecksPerDay} random reminders between 9 AM - 9 PM
              </Text>
            </View>
          )}
        </View>

        {/* Circadian */}
        <Text style={styles.sectionLabel}>CIRCADIAN RHYTHM</Text>
        <View style={styles.card}>
          <TimePicker
            label="Wake Time"
            hour={settings.wakeTime.hour}
            minute={settings.wakeTime.minute}
            onChange={settings.setWakeTime}
          />
          <TimePicker
            label="Sleep Time"
            hour={settings.sleepTime.hour}
            minute={settings.sleepTime.minute}
            onChange={settings.setSleepTime}
          />

          <SettingToggle
            label="Morning Light Reminder"
            value={settings.lightReminderEnabled}
            onToggle={() => settings.toggleSetting('lightReminderEnabled')}
          />
          {settings.lightReminderEnabled && (
            <View style={styles.infoRow}>
              <Ionicons name="sunny-outline" size={16} color={Colors.amber} />
              <Text style={styles.infoText}>
                Fires at {format12h(lightReminderTime.hour, lightReminderTime.minute)} (15 min after wake)
              </Text>
            </View>
          )}

          <SettingToggle
            label="Blue Light Wind-Down"
            value={settings.blueLightAlertEnabled}
            onToggle={() => settings.toggleSetting('blueLightAlertEnabled')}
          />
          {settings.blueLightAlertEnabled && (
            <View style={styles.infoRow}>
              <Ionicons name="moon-outline" size={16} color={Colors.accent} />
              <Text style={styles.infoText}>
                Fires at {format12h(blueLightReminderTime.hour, blueLightReminderTime.minute)} (2 hrs before sleep)
              </Text>
            </View>
          )}
        </View>

        {/* Info */}
        <Text style={styles.sectionLabel}>APP</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={16} color={Colors.textMuted} />
            <Text style={styles.infoText}>Day {daysUsed + 1} of your journey</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="lock-open-outline" size={16} color={Colors.textMuted} />
            <Text style={styles.infoText}>
              Program scope: {presetTechniques.length} exercises, {presetArticles.length} articles
            </Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>PROGRAM PRESET</Text>
        <View style={styles.card}>
          <Text style={styles.presetHelp}>
            Choose the content scope for your protocol, library, and learn sections.
          </Text>
          <View style={styles.presetGrid}>
            {compositionPresets.map((preset) => {
              const active = settings.compositionPresetId === preset.id;
              return (
                <Pressable
                  key={preset.id}
                  style={[styles.presetItem, active && styles.presetItemActive]}
                  onPress={() => settings.setCompositionPresetId(preset.id)}
                >
                  <Text style={[styles.presetLabel, active && styles.presetLabelActive]}>
                    {preset.label}
                  </Text>
                  <Text style={styles.presetDesc}>{preset.description}</Text>
                </Pressable>
              );
            })}
          </View>
          {activePreset && (
            <View style={styles.infoRow}>
              <Ionicons name="layers-outline" size={16} color={Colors.textMuted} />
              <Text style={styles.infoText}>Active preset: {activePreset.label}</Text>
            </View>
          )}
        </View>

        <Text style={styles.version}>Prime Form v1.0.0</Text>
        <Text style={styles.disclaimer}>{EDUCATIONAL_DISCLAIMER}</Text>
        <Pressable accessibilityRole="link" onPress={() => openExternalLink(PRIVACY_POLICY_URL)}>
          <Text style={styles.linkText}>Privacy Policy</Text>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => openExternalLink(TERMS_OF_SERVICE_URL)}>
          <Text style={styles.linkText}>Terms of Service</Text>
        </Pressable>
        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </View>
  );
}

function SettingToggle({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <View style={toggleStyles.row}>
      <Text style={toggleStyles.label}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: Colors.surface, true: Colors.accentDim }}
        thumbColor={value ? Colors.accent : Colors.textMuted}
      />
    </View>
  );
}

const toggleStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  label: {
    color: Colors.text,
    fontSize: Font.size.md,
  },
});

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
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.bold,
    letterSpacing: 1.5,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderTopColor: 'rgba(255,255,255,0.04)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  infoText: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
  },
  presetHelp: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  presetGrid: {
    gap: Spacing.sm,
  },
  presetItem: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  presetItemActive: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentDim,
  },
  presetLabel: {
    color: Colors.text,
    fontSize: Font.size.md,
    fontWeight: Font.weight.semibold,
    marginBottom: 4,
  },
  presetLabelActive: {
    color: Colors.accent,
  },
  presetDesc: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    lineHeight: 18,
  },
  profileLabel: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.semibold,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  chip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  chipActive: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(0, 229, 160, 0.1)',
  },
  chipText: {
    color: Colors.textSecondary,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.medium,
  },
  chipTextActive: {
    color: Colors.accent,
  },
  profileSummaryText: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    textTransform: 'capitalize',
    marginBottom: Spacing.xs,
  },
  version: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  disclaimer: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    textAlign: 'center',
    marginTop: Spacing.md,
    lineHeight: 16,
  },
  linkText: {
    color: Colors.textSecondary,
    fontSize: Font.size.xs,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});

const scanStyles = StyleSheet.create({
  rescanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.accentDim,
  },
  rescanText: {
    color: Colors.accent,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.semibold,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
  },
  deleteText: {
    color: Colors.red,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.semibold,
  },

  // CTA when no scan
  ctaContainer: {
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  ctaTitle: {
    color: Colors.text,
    fontSize: Font.size.lg,
    fontWeight: Font.weight.bold,
  },
  ctaDesc: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  ctaBtn: {
    backgroundColor: Colors.accent,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
  },
  ctaBtnText: {
    color: Colors.bg,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
  },
});
