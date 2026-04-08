import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/constants/theme';
import { useFaceScanStore } from '@/stores/useFaceScanStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import FaceScanCamera from '@/components/FaceScanCamera';
import { createFaceScanBlueprint } from '@/utils/faceScanInsights';
import type { FaceScanArea } from '@/data/techniques';
import type { FaceScanAnalysisMode, FaceScanScores } from '@/stores/useFaceScanStore';

export default function FaceScanScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const addScan = useFaceScanStore((s) => s.addScan);
  const setFaceScanData = useSettingsStore((s) => s.setFaceScanData);

  const handleComplete = useCallback((result: {
    photoUri: string;
    scores: FaceScanScores;
    areas: FaceScanArea[];
    analysisMode: FaceScanAnalysisMode;
  }) => {
    const blueprint = createFaceScanBlueprint(result.scores, result.areas, result.analysisMode);

    addScan({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      scores: result.scores,
      areas: result.areas,
      analysisMode: result.analysisMode,
      blueprint,
    });

    setFaceScanData(result.areas);
    router.back();
  }, [addScan, setFaceScanData, router]);

  const handleSkip = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + Spacing.lg }]}>
      <FaceScanCamera onComplete={handleComplete} onSkip={handleSkip} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing.lg,
  },
});
