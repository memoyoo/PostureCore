import { Platform } from 'react-native';
export interface NotificationSettings {
  morningEnabled: boolean;
  morningHour: number;
  morningMinute: number;
  eveningEnabled: boolean;
  eveningHour: number;
  eveningMinute: number;
  chewingEnabled: boolean;
  chewingHour: number;
  chewingMinute: number;
  postureChecksEnabled: boolean;
  postureChecksPerDay: number;
  lightReminderEnabled: boolean;
  wakeHour: number;
  wakeMinute: number;
  blueLightEnabled: boolean;
  sleepHour: number;
  sleepMinute: number;
}

export async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const native = await import('./notifications.native');
  return native.requestPermissions();
}

export async function cancelAll(): Promise<void> {
  if (Platform.OS === 'web') return;
  const native = await import('./notifications.native');
  return native.cancelAll();
}

export async function scheduleAllNotifications(settings: NotificationSettings): Promise<void> {
  if (Platform.OS === 'web') return;
  const native = await import('./notifications.native');
  return native.scheduleAllNotifications(settings);
}
