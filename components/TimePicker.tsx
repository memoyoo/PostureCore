import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Modal, ScrollView } from 'react-native';
import { Colors, Spacing, Radius, Font } from '@/constants/theme';
import { safeImpact } from '@/utils/haptics';

const HOURS = Array.from({ length: 24 }, (_, index) => index);
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

interface TimePickerProps {
  hour: number;
  minute: number;
  onChange: (hour: number, minute: number) => void;
  label: string;
}

export default function TimePicker({ hour, minute, onChange, label }: TimePickerProps) {
  const [visible, setVisible] = useState(false);
  const [selHour, setSelHour] = useState(hour);
  const [selMinute, setSelMinute] = useState(minute);

  const formatTime = (h: number, m: number) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${displayH}:${String(m).padStart(2, '0')} ${period}`;
  };

  const confirm = () => {
    onChange(selHour, selMinute);
    setVisible(false);
    safeImpact();
  };

  return (
    <>
      <Pressable style={styles.row} onPress={() => setVisible(true)}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{formatTime(hour, minute)}</Text>
      </Pressable>

      <Modal visible={visible} transparent animationType="fade">
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <View style={styles.sheet} onStartShouldSetResponder={() => true}>
            <Text style={styles.sheetTitle}>{label}</Text>
            <View style={styles.pickerRow}>
              <ScrollView style={styles.pickerCol} showsVerticalScrollIndicator={false}>
                {HOURS.map((h) => (
                  <Pressable
                    key={h}
                    style={[styles.pickerItem, h === selHour && styles.pickerItemActive]}
                    onPress={() => setSelHour(h)}
                  >
                    <Text style={[styles.pickerText, h === selHour && styles.pickerTextActive]}>
                      {h === 0 ? '12 AM' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <ScrollView style={styles.pickerCol} showsVerticalScrollIndicator={false}>
                {MINUTES.map((m) => (
                  <Pressable
                    key={m}
                    style={[styles.pickerItem, m === selMinute && styles.pickerItemActive]}
                    onPress={() => setSelMinute(m)}
                  >
                    <Text style={[styles.pickerText, m === selMinute && styles.pickerTextActive]}>
                      :{String(m).padStart(2, '0')}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
            <Pressable style={styles.confirmBtn} onPress={confirm}>
              <Text style={styles.confirmText}>Set Time</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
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
  value: {
    color: Colors.accent,
    fontSize: Font.size.md,
    fontWeight: Font.weight.semibold,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  sheetTitle: {
    color: Colors.text,
    fontSize: Font.size.xl,
    fontWeight: Font.weight.bold,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    height: 200,
  },
  pickerCol: {
    flex: 1,
  },
  pickerItem: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.sm,
    marginBottom: 2,
  },
  pickerItemActive: {
    backgroundColor: Colors.accentDim,
  },
  pickerText: {
    color: Colors.textSecondary,
    fontSize: Font.size.md,
    textAlign: 'center',
  },
  pickerTextActive: {
    color: Colors.accent,
    fontWeight: Font.weight.bold,
  },
  confirmBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  confirmText: {
    color: Colors.bg,
    fontSize: Font.size.md,
    fontWeight: Font.weight.bold,
  },
});
