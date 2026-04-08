import React, { useMemo, useState } from 'react';
import { View, Image, Text, StyleSheet, Dimensions, PanResponder } from 'react-native';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';

interface PhotoSliderProps {
  beforeUri: string;
  afterUri: string;
  beforeDate: string;
  afterDate: string;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDER_WIDTH = SCREEN_WIDTH - Spacing.lg * 2;
const SLIDER_HEIGHT = SLIDER_WIDTH * 1.2;

export default function PhotoSlider({ beforeUri, afterUri, beforeDate, afterDate }: PhotoSliderProps) {
  const [position, setPosition] = useState(SLIDER_WIDTH / 2);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (_, gestureState) => {
          const newPos = Math.max(0, Math.min(SLIDER_WIDTH, gestureState.moveX - Spacing.lg));
          setPosition(newPos);
        },
      }),
    []
  );

  return (
    <View style={styles.container}>
      <View style={styles.sliderBox} {...panResponder.panHandlers}>
        <Image source={{ uri: afterUri }} style={styles.fullImage} />
        <View style={[styles.beforeClip, { width: position }]}>
          <Image source={{ uri: beforeUri }} style={styles.fullImage} />
        </View>
        <View style={[styles.divider, { left: position - 1 }]}>
          <View style={styles.handle} />
        </View>
      </View>
      <View style={styles.labels}>
        <Text style={styles.labelText}>{beforeDate}</Text>
        <Text style={styles.labelText}>{afterDate}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.md,
  },
  sliderBox: {
    width: SLIDER_WIDTH,
    height: SLIDER_HEIGHT,
    borderRadius: Radius.md,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  fullImage: {
    width: SLIDER_WIDTH,
    height: SLIDER_HEIGHT,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  beforeClip: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: SLIDER_HEIGHT,
    overflow: 'hidden',
  },
  divider: {
    position: 'absolute',
    top: 0,
    width: 2,
    height: SLIDER_HEIGHT,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  labelText: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
  },
});
