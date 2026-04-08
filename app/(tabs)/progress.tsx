import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, Image, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { useProtocolStore } from '@/stores/useProtocolStore';
import { useProgressStore } from '@/stores/useProgressStore';
import StreakBadge from '@/components/StreakBadge';
import WeeklyChart from '@/components/WeeklyChart';
import CalendarHeatmap from '@/components/CalendarHeatmap';
import PhotoSlider from '@/components/PhotoSlider';

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { getCompletionForDay } = useProtocolStore();
  const { streak, bestStreak, photos, addPhoto } = useProgressStore();
  const [compareMode, setCompareMode] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [3, 4],
    });
    if (!result.canceled && result.assets[0]) {
      addPhoto(result.assets[0].uri);
    }
  };

  const toggleSelect = (uri: string) => {
    if (selected.includes(uri)) {
      setSelected(selected.filter((s) => s !== uri));
    } else if (selected.length < 2) {
      setSelected([...selected, uri]);
    }
  };

  const comparing = compareMode && selected.length === 2;
  const photo1 = photos.find((p) => p.uri === selected[0]);
  const photo2 = photos.find((p) => p.uri === selected[1]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>Progress</Text>

        <StreakBadge streak={streak} bestStreak={bestStreak} />

        <View style={styles.spacer} />
        <WeeklyChart getCompletion={getCompletionForDay} />

        <View style={styles.spacer} />
        <CalendarHeatmap getCompletion={getCompletionForDay} />

        <View style={styles.spacer} />
        <View style={styles.photoHeader}>
          <Text style={styles.sectionTitle}>Photo Log</Text>
          <View style={styles.photoActions}>
            {photos.length >= 2 && (
              <Pressable
                style={[styles.smallBtn, compareMode && styles.smallBtnActive]}
                onPress={() => { setCompareMode(!compareMode); setSelected([]); }}
              >
                <Text style={[styles.smallBtnText, compareMode && styles.smallBtnTextActive]}>
                  {compareMode ? 'Cancel' : 'Compare'}
                </Text>
              </Pressable>
            )}
            <Pressable style={styles.addBtn} onPress={pickPhoto}>
              <Ionicons name="camera-outline" size={18} color={Colors.bg} />
              <Text style={styles.addBtnText}>Add</Text>
            </Pressable>
          </View>
        </View>

        {comparing && photo1 && photo2 && (
          <PhotoSlider
            beforeUri={photo1.uri}
            afterUri={photo2.uri}
            beforeDate={photo1.date}
            afterDate={photo2.date}
          />
        )}

        {compareMode && !comparing && (
          <Text style={styles.compareHint}>
            Select {2 - selected.length} photo{selected.length === 1 ? '' : 's'} to compare
          </Text>
        )}

        {photos.length === 0 ? (
          <View style={styles.emptyPhotos}>
            <Ionicons name="images-outline" size={40} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No photos yet</Text>
            <Text style={styles.emptySubtext}>Take progress photos to track your transformation</Text>
          </View>
        ) : (
          <View style={styles.photoGrid}>
            {photos.map((photo) => (
              <Pressable
                key={photo.uri}
                style={[styles.photoItem, compareMode && selectedSet.has(photo.uri) && styles.photoSelected]}
                onPress={() => compareMode && toggleSelect(photo.uri)}
              >
                <Image source={{ uri: photo.uri }} style={styles.photoImage} />
                <Text style={styles.photoDate}>{photo.date}</Text>
                {compareMode && selectedSet.has(photo.uri) && (
                  <View style={styles.selectedBadge}>
                    <Text style={styles.selectedBadgeText}>
                      {selected.indexOf(photo.uri) + 1}
                    </Text>
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </View>
  );
}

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
  spacer: {
    height: Spacing.md,
  },
  photoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: Font.size.xl,
    fontWeight: Font.weight.bold,
  },
  photoActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  smallBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
  },
  smallBtnActive: {
    backgroundColor: Colors.redDim,
  },
  smallBtnText: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.medium,
  },
  smallBtnTextActive: {
    color: Colors.red,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accent,
  },
  addBtnText: {
    color: Colors.bg,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.bold,
  },
  compareHint: {
    color: Colors.amber,
    fontSize: Font.size.sm,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  emptyPhotos: {
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    fontWeight: Font.weight.medium,
    marginTop: Spacing.sm,
  },
  emptySubtext: {
    color: Colors.textMuted,
    fontSize: Font.size.sm,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  photoItem: {
    width: '48%',
    borderRadius: Radius.md,
    overflow: 'hidden',
    backgroundColor: Colors.card,
  },
  photoSelected: {
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  photoImage: {
    width: '100%',
    aspectRatio: 3 / 4,
    backgroundColor: Colors.surface,
  },
  photoDate: {
    color: Colors.textMuted,
    fontSize: Font.size.xs,
    padding: Spacing.sm,
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedBadgeText: {
    color: Colors.bg,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.bold,
  },
});
