/** Helpers for the day-wise current-affairs feed. Tags are stored as "English|हिन्दी" with underscores for spaces. */
export const tagLabel = (tag: string | undefined, lang: 'en' | 'hi'): string => {
  if (!tag) return '';
  const [en, hi] = tag.split('|');
  return (lang === 'hi' ? hi || en : en).replace(/_/g, ' ');
};

/** The summary holds one key point per line; a "§mind:" line carries the one-line recap (A ➜ B ➜ C). */
export function parseSummary(summary: string | undefined): { points: string[]; recap: string[] } {
  const points: string[] = [];
  let recap: string[] = [];
  for (const line of (summary ?? '').split('\n')) {
    if (line.startsWith('§mind:')) recap = line.slice(6).split('➜').map((x) => x.trim()).filter(Boolean);
    else if (line.trim()) points.push(line.trim());
  }
  return { points, recap };
}

const EN_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HI_DAYS = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const HI_MONTHS = ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुला', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'];

/** "2026-02-03" -> "Tue, 3 Feb" (or "मंगल, 3 फ़र"). Dates are plain calendar days, so no time-zone shifts. */
export function dayLabel(iso: string, lang: 'en' | 'hi'): string {
  const [y, m, d] = iso.split('-').map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${(lang === 'hi' ? HI_DAYS : EN_DAYS)[wd]}, ${d} ${(lang === 'hi' ? HI_MONTHS : EN_MONTHS)[m - 1]}`;
}
/** "2026-11" -> "Nov 2026". */
export function monthLabel(ym: string, lang: 'en' | 'hi'): string {
  const [y, m] = ym.split('-').map(Number);
  return `${(lang === 'hi' ? HI_MONTHS : EN_MONTHS)[m - 1]} ${y}`;
}
/** First and last calendar day of "2026-11". */
export function monthRange(ym: string): { from: string; to: string } {
  const [y, m] = ym.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { from: `${ym}-01`, to: `${ym}-${String(last).padStart(2, '0')}` };
}
/** Today in India as YYYY-MM-DD (the app's day boundary). */
export function istToday(now = new Date()): string {
  return new Date(now.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);
}
