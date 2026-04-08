import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface CategoryPillProps {
  label: string;
  icon: string;
  isActive: boolean;
  onPress: () => void;
}

export default function CategoryPill({ label, icon, isActive, onPress }: CategoryPillProps) {
  return (
    <Pressable
      style={[styles.pill, isActive && styles.pillActive]}
      onPress={onPress}
    >
      <Ionicons
        name={icon as IoniconName}
        size={14}
        color={isActive ? Colors.bg : Colors.textSecondary}
      />
      <Text style={[styles.label, isActive && styles.labelActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pillActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: Font.size.sm,
    fontWeight: Font.weight.medium,
  },
  labelActive: {
    color: Colors.bg,
  },
});
