import * as Notifications from 'expo-notifications';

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

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function cancelAll(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

async function scheduleDailyNotification(
  id: string,
  title: string,
  body: string,
  hour: number,
  minute: number
): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

const POSTURE_MESSAGES = [
  'Tongue on the roof? 👅',
  'Breathing through your nose? 🫁',
  'Check your posture - shoulders back, spine tall.',
  'Lips sealed, teeth apart. Quick check.',
  'Are you mouth breathing right now? Fix it.',
  'Tongue posture check - full palate contact.',
  'Sit up straight. Back breathing.',
  "Quick mew check - where's your tongue?",
];

export async function scheduleAllNotifications(settings: NotificationSettings): Promise<void> {
  await cancelAll();
  const granted = await requestPermissions();
  if (!granted) return;

  if (settings.morningEnabled) {
    await scheduleDailyNotification(
      'morning-protocol',
      'Morning Protocol',
      "Time to start your morning routine. Let's build that face.",
      settings.morningHour,
      settings.morningMinute
    );
  }

  if (settings.eveningEnabled) {
    await scheduleDailyNotification(
      'evening-protocol',
      'Evening Protocol',
      'Wind-down time. Complete your evening routine.',
      settings.eveningHour,
      settings.eveningMinute
    );
  }

  if (settings.chewingEnabled) {
    await scheduleDailyNotification(
      'chewing-reminder',
      'Chewing Reminder',
      'Time for bilateral chewing. Grab your gum.',
      settings.chewingHour,
      settings.chewingMinute
    );
  }

  if (settings.postureChecksEnabled) {
    const count = settings.postureChecksPerDay;
    const startHour = 9;
    const endHour = 21;
    const gap = (endHour - startHour) / count;

    for (let i = 0; i < count; i++) {
      const baseHour = startHour + gap * i + Math.random() * (gap * 0.6);
      const hour = Math.min(endHour, Math.floor(baseHour));
      const minute = Math.floor((baseHour - Math.floor(baseHour)) * 60);
      const msg = POSTURE_MESSAGES[i % POSTURE_MESSAGES.length];

      await scheduleDailyNotification(
        `posture-check-${i}`,
        'Posture Check',
        msg,
        hour,
        minute
      );
    }
  }

  if (settings.lightReminderEnabled) {
    let lHour = settings.wakeHour;
    let lMin = settings.wakeMinute + 15;
    if (lMin >= 60) {
      lHour += 1;
      lMin -= 60;
    }
    await scheduleDailyNotification(
      'light-reminder',
      'Morning Light',
      'Get outside for 10-15 min of sunlight. No sunglasses.',
      lHour,
      lMin
    );
  }

  if (settings.blueLightEnabled) {
    let bHour = settings.sleepHour - 2;
    const bMin = settings.sleepMinute;
    if (bHour < 0) bHour += 24;
    await scheduleDailyNotification(
      'blue-light-alert',
      'Blue Light Wind-Down',
      'Time to dim screens and start your wind-down protocol.',
      bHour,
      bMin
    );
  }
}
