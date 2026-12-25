import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const REMINDER_MESSAGES = [
  'Rota direksiyon başında seni bekliyor! 🧭🚗 Bugünkü 5 dakikalık turunu tamamla, serin bozulmasın!',
  'Ehliyet sınavı yaklaşıyor! 🚦 Bugün 10 tabela çözmeye ne dersin?',
  'Serini koruma zamanı! 🔥 Rota ile 1 mini ders çöz, +25 XP kap!',
  'Trafik kuralları tazelenmek ister! 🛣️ Kısa bir deneme seni 70+ puana yaklaştırır.',
];

export async function configureDailyReminder(
  enabled: boolean,
  hour: number,
  minute: number
): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!enabled) return true;

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('daily-reminder', {
        name: 'Günlük Çalışma Hatırlatıcısı',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 150, 200],
        lightColor: '#58CC02',
      });
    }

    const body =
      REMINDER_MESSAGES[Math.floor(Math.random() * REMINDER_MESSAGES.length)];

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Ehliyetling · Rota Seni Çağırıyor! 🧭',
        body,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: Platform.OS === 'android' ? 'daily-reminder' : undefined,
      },
    });
    return true;
  } catch {
    return false;
  }
}
