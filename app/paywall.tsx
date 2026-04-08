import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import Constants from 'expo-constants';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { EDUCATIONAL_DISCLAIMER, PRIVACY_POLICY_URL, TERMS_OF_SERVICE_URL } from '@/constants/legal';
import { useEntitlementStore } from '@/stores/useEntitlementStore';

export default function PaywallScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const setDevProOverride = useEntitlementStore((s) => s.setDevProOverride);
  const billingEnabled =
    Boolean(Constants.expoConfig?.extra?.billingEnabled) ||
    process.env.EXPO_PUBLIC_BILLING_ENABLED === 'true';

  const openSafeLink = async (url: string) => {
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) return;
    await Linking.openURL(url);
  };

  const handleManageSubscriptions = async () => {
    const url =
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/account/subscriptions'
        : 'https://play.google.com/store/account/subscriptions';
    await openSafeLink(url);
  };

  const handleStartTrial = () => {
    if (__DEV__) {
      setDevProOverride(true);
      router.back();
      return;
    }

    if (!billingEnabled) {
      return;
    }

    // Billing provider integration placeholder.
    // Keep this branch explicit so production builds do not silently grant access.
    router.back();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + Spacing.lg }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Start Pro and unlock full personalization</Text>
        <Text style={styles.subtitle}>
          {billingEnabled
            ? 'Choose a plan with a 7-day free trial.'
            : 'Purchases are currently unavailable in this build.'}
        </Text>

        <View style={styles.planCard}>
          <Text style={styles.planName}>Monthly Pro</Text>
          <Text style={styles.planPrice}>[Set in App Store]</Text>
          <Text style={styles.planTrial}>7-day free trial</Text>
        </View>

        <View style={[styles.planCard, styles.planCardFeatured]}>
          <Text style={styles.planBadge}>Best Value</Text>
          <Text style={styles.planName}>Annual Pro</Text>
          <Text style={styles.planPrice}>[Set in App Store]</Text>
          <Text style={styles.planTrial}>7-day free trial</Text>
        </View>

        <Pressable
          style={[styles.cta, !billingEnabled && !__DEV__ && styles.ctaDisabled]}
          onPress={handleStartTrial}
          disabled={!billingEnabled && !__DEV__}
        >
          <Text style={[styles.ctaText, !billingEnabled && !__DEV__ && styles.ctaTextDisabled]}>
            {billingEnabled || __DEV__ ? 'Start Free Trial' : 'Purchases Unavailable'}
          </Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={() => router.back()}>
          <Text style={styles.secondaryText}>Not now</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={handleManageSubscriptions}>
          <Text style={styles.secondaryText}>Manage Subscriptions</Text>
        </Pressable>

        <Text style={styles.legalText}>
          Subscription auto-renews unless canceled at least 24 hours before the current period ends.
        </Text>
        <Text style={styles.legalText}>
          Manage or cancel anytime in Apple/Google account settings.
        </Text>
        <Pressable accessibilityRole="link" onPress={() => openSafeLink(TERMS_OF_SERVICE_URL)}>
          <Text style={styles.linkText}>Terms of Service</Text>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => openSafeLink(PRIVACY_POLICY_URL)}>
          <Text style={styles.linkText}>Privacy Policy</Text>
        </Pressable>
        <Text style={styles.disclaimer}>{EDUCATIONAL_DISCLAIMER}</Text>

        {__DEV__ && (
          <Text style={styles.devTag}>DEV MODE: Start Free Trial toggles Pro access locally.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing.lg,
  },
  scroll: {
    paddingBottom: Spacing.xxl,
  },
  title: {
    color: Colors.text,
    fontSize: Font.size.hero,
    fontWeight: Font.weight.bold,
    lineHeight: 40,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    marginBottom: Spacing.lg,
  },
  planCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  planCardFeatured: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentDim,
  },
  planBadge: {
    color: Colors.accent,
    fontSize: Font.size.xs,
    fontWeight: Font.weight.bold,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  planName: {
    color: Colors.text,
    fontSize: Font.size.xl,
    fontWeight: Font.weight.bold,
  },
  planPrice: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    marginTop: 4,
  },
  planTrial: {
    color: Colors.accent,
    fontSize: Font.size.sm,
    marginTop: Spacing.xs,
    fontWeight: Font.weight.semibold,
  },
  cta: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.full,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    marginTop: Spacing.sm,
  },
  ctaText: {
    color: Colors.bg,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
  },
  ctaDisabled: {
    backgroundColor: Colors.surface,
  },
  ctaTextDisabled: {
    color: Colors.textMuted,
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    marginTop: Spacing.xs,
  },
  secondaryText: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
  },
  legalText: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    lineHeight: 16,
    marginTop: Spacing.md,
  },
  linkText: {
    color: Colors.textSecondary,
    fontSize: Font.size.xs,
    marginTop: Spacing.sm,
  },
  disclaimer: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    lineHeight: 16,
    marginTop: Spacing.md,
  },
  devTag: {
    color: Colors.amber,
    fontSize: Font.size.xs,
    marginTop: Spacing.md,
  },
});
