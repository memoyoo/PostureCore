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
  return false;
}

export async function cancelAll(): Promise<void> {
  return;
}

export async function scheduleAllNotifications(_: NotificationSettings): Promise<void> {
  return;
}
