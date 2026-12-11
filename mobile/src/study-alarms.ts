import { Platform } from 'react-native';
import type { PlannerPlan, PlannerTask } from '@eg/api';

/**
 * "Time to study" alarms for the student's own plan, scheduled on the phone itself (so they ring even offline).
 * The server also drops the same reminder in the in-app inbox. Everything here is best effort: a phone that
 * refuses notifications simply gets the inbox reminder.
 */
type Notifications = typeof import('expo-notifications');
let mod: Notifications | null | undefined;
function load(): Notifications | null {
  if (mod !== undefined) return mod;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('expo-notifications') as Notifications;
  } catch {
    mod = null;
  }
  return mod;
}

const CHANNEL = 'study';
const IST_MIN = 330;

/** The real instant of "IST day + minutes after midnight", whatever time zone the phone is set to. */
export const istInstant = (ymd: string, min: number) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!, 0, 0) + (min - IST_MIN) * 60_000);
};

export async function ensureAlarmPermission(): Promise<boolean> {
  const N = load();
  if (!N) return false;
  try {
    if (Platform.OS === 'android') {
      await N.setNotificationChannelAsync(CHANNEL, { name: 'Study reminders', importance: N.AndroidImportance.MAX, vibrationPattern: [0, 400, 250, 400], lockscreenVisibility: N.AndroidNotificationVisibility.PUBLIC, sound: 'default', enableVibrate: true });
    }
    const cur = await N.getPermissionsAsync();
    if (cur.granted) return true;
    return (await N.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

export async function cancelStudyAlarms() {
  const N = load();
  if (!N) return;
  try {
    const all = await N.getAllScheduledNotificationsAsync();
    await Promise.all(all.filter((n) => (n.content.data as { kind?: string } | null)?.kind === 'study').map((n) => N.cancelScheduledNotificationAsync(n.identifier)));
  } catch {
    /* nothing to cancel */
  }
}

export interface AlarmText {
  title: string;
  wakeTitle: string;
  wakeBody: string;
  /** title shown for a task */
  taskTitle: (t: PlannerTask) => string;
  time: (min: number) => string;
}

/** Replace every study alarm with the ones the plan needs now: the wake-up alarm and each pending block of the next 3 days. */
export async function syncStudyAlarms(plan: PlannerPlan, tasks: PlannerTask[], text: AlarmText) {
  const N = load();
  if (!N) return;
  await cancelStudyAlarms();
  if (!plan.remindersOn && !plan.wakeAlarmOn) return;
  if (!(await ensureAlarmPermission())) return;
  const now = Date.now();
  try {
    if (plan.remindersOn) {
      for (const t of tasks) {
        if (t.status !== 'pending') continue;
        const at = istInstant(t.date, t.startMin);
        if (at.getTime() <= now + 30_000) continue;
        await N.scheduleNotificationAsync({
          content: { title: text.title, body: `${text.time(t.startMin)} · ${text.taskTitle(t)} (${t.minutes})`, sound: 'default', data: { kind: 'study', taskId: t.id, screen: 'planner' } },
          trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
        });
      }
    }
    if (plan.wakeAlarmOn) {
      const local = istInstant('2026-01-01', plan.wakeMin); // only its local clock time is used
      await N.scheduleNotificationAsync({
        content: { title: text.wakeTitle, body: text.wakeBody, sound: 'default', data: { kind: 'study', screen: 'planner' } },
        trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour: local.getHours(), minute: local.getMinutes(), channelId: CHANNEL },
      });
    }
  } catch {
    /* the in-app inbox still reminds the student */
  }
}

/** Show a study alarm as a banner even while the app is open. */
export function showAlarmsInForeground() {
  const N = load();
  if (!N) return;
  try {
    N.setNotificationHandler({ handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }) });
  } catch {
    /* not supported here */
  }
}
