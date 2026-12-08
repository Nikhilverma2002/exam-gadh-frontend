import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BookX, Check, ClipboardList, Crown, Moon, Sparkles, TrendingUp } from 'lucide-react-native';
import { Text, View } from 'react-native';
import type { BattleLevel, BattleMe } from '@eg/api';
import { useI18n, type MessageKey } from '@/lib/i18n';
import { C, shadow } from '@/theme';
import { Badge, Button, ProgressBar, Row } from '@/ui';

/** "6h 20m" / "45m" until the daily battles reset. */
export function useUntil() {
  const { lang } = useI18n();
  return (iso: string) => {
    const mins = Math.max(1, Math.round((new Date(iso).getTime() - Date.now()) / 60000));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return lang === 'hi' ? (h ? `${h} घंटे ${m} मिनट` : `${m} मिनट`) : h ? `${h}h ${m}m` : `${m}m`;
  };
}

/** Today's battles as filled dots: one for the free plan, five for Premium. */
export function QuotaCard({ m }: { m: BattleMe }) {
  const { t, num } = useI18n();
  const until = useUntil();
  return (
    <View style={{ backgroundColor: C.white, borderRadius: 24, padding: 16, marginTop: 14, ...shadow.card }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 15, fontWeight: '800', color: C.ink }}>{t('battle.today')}</Text>
        {m.paid ? <Badge text="Premium" tone="gold" /> : <Badge text={t('app.free')} tone="mint" />}
      </Row>
      <Row gap={8} style={{ marginTop: 12 }}>
        {Array.from({ length: m.limit }, (_, i) => {
          const used = i < m.used;
          return (
            <View key={i} style={{ flex: 1, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: used ? C.primarySoft : C.primarySofter, borderWidth: 1.5, borderColor: used ? C.primary : C.line }}>
              {used ? <Check size={18} color={C.primary} strokeWidth={3} /> : <Text style={{ color: C.faint, fontWeight: '800' }}>{i + 1}</Text>}
            </View>
          );
        })}
      </Row>
      <Row style={{ justifyContent: 'space-between', marginTop: 10 }}>
        <Text style={{ fontSize: 12.5, color: C.muted, fontWeight: '700' }}>{t('battle.today.n', { used: num(Math.min(m.used, m.limit)), limit: num(m.limit) })}</Text>
        <Text style={{ fontSize: 12.5, color: C.muted }}>{m.left > 0 ? t('battle.left', { n: num(m.left) }) : t('battle.resets', { time: until(m.resetsAt) })}</Text>
      </Row>
      <Text style={{ fontSize: 11.5, color: C.faint, marginTop: 6 }}>{m.paid ? t('battle.pip.paid') : t('battle.pip.free')}</Text>
    </View>
  );
}

const STEPS: Array<BattleLevel['key']> = ['easy', 'easy_medium', 'medium', 'medium_hard', 'hard'];
const STEP_COLORS = ['#2FD6BF', '#6FD3F2', '#8A76FF', '#FF9D5C', '#E5486C'];

/** The easy -> hard ladder: where the student is now and how close the next level check is. */
export function LevelCard({ m }: { m: BattleMe }) {
  const { t, num } = useI18n();
  const l = m.level;
  const key = `battle.level.${l.key}` as MessageKey;
  return (
    <View style={{ backgroundColor: C.white, borderRadius: 24, padding: 16, marginTop: 14, ...shadow.card }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row gap={8}>
          <TrendingUp size={18} color={C.primary} />
          <Text style={{ fontSize: 15, fontWeight: '800', color: C.ink }}>{t('battle.level.title')}</Text>
        </Row>
        <View style={{ backgroundColor: STEP_COLORS[l.tier], paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 }}>
          <Text style={{ color: C.white, fontWeight: '800', fontSize: 12 }}>{t(key)}</Text>
        </View>
      </Row>
      <Row gap={5} style={{ marginTop: 14 }}>
        {STEPS.map((k, i) => (
          <View key={k} style={{ flex: 1, height: 10, borderRadius: 99, backgroundColor: i <= l.tier ? STEP_COLORS[i] : C.primarySoft, opacity: i === l.tier ? 1 : i < l.tier ? 0.55 : 1 }} />
        ))}
      </Row>
      <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
        <Text style={{ fontSize: 11, color: C.faint, fontWeight: '700' }}>{t('battle.level.easy')}</Text>
        <Text style={{ fontSize: 11, color: C.faint, fontWeight: '700' }}>{t('battle.level.hard')}</Text>
      </Row>
      <View style={{ marginTop: 12 }}>
        <ProgressBar value={Math.round(l.progress * 100)} max={100} tone={STEP_COLORS[l.tier]} />
      </View>
      <Text style={{ fontSize: 12.5, color: C.muted, marginTop: 8 }}>
        {m.played === 0 ? t('battle.level.new') : t(l.unit === 'questions' ? 'battle.level.next.questions' : 'battle.level.next.battles', { have: num(l.have), need: num(l.need) })}
        {l.accuracyPct !== null ? `  ·  ${t('battle.level.acc', { pct: num(l.accuracyPct) })}` : ''}
      </Text>
      <Text style={{ fontSize: 11.5, color: C.faint, marginTop: 4 }}>{t('battle.level.hint')}</Text>
    </View>
  );
}

/** A free student who has used the day's battle: a clear, friendly Premium offer. */
export function PremiumWall({ m }: { m: BattleMe }) {
  const { t } = useI18n();
  const until = useUntil();
  return (
    <LinearGradient colors={['#2B1C86', '#5A3DF0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 28, padding: 20, marginTop: 14, ...shadow.lift }}>
      <Row>
        <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
          <Crown size={28} color="#FFD36B" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: C.white, fontSize: 18, fontWeight: '800' }}>{t('battle.upgrade.title')}</Text>
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 }}>{t('battle.upgrade.body')}</Text>
        </View>
      </Row>
      <View style={{ marginTop: 14, gap: 8 }}>
        {(['battle.upgrade.b1', 'battle.upgrade.b2', 'battle.upgrade.b3'] as const).map((k) => (
          <Row key={k} gap={8}>
            <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#2FD6BF', alignItems: 'center', justifyContent: 'center' }}><Check size={13} color={C.white} strokeWidth={3.5} /></View>
            <Text style={{ color: C.white, fontWeight: '600', flex: 1 }}>{t(k)}</Text>
          </Row>
        ))}
      </View>
      <Button title={t('battle.upgrade.cta')} variant="accent" icon={Sparkles} onPress={() => router.push('/plans')} style={{ marginTop: 16 }} />
      <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12.5, textAlign: 'center', marginTop: 10 }}>{t('battle.upgrade.later', { time: until(m.resetsAt) })}</Text>
    </LinearGradient>
  );
}

/** A Premium student who has used all of today's battles: calm, with useful things to do instead. */
export function CapWall({ m }: { m: BattleMe }) {
  const { t, num } = useI18n();
  const until = useUntil();
  return (
    <View style={{ backgroundColor: C.white, borderRadius: 28, padding: 20, marginTop: 14, alignItems: 'center', ...shadow.card }}>
      <View style={{ width: 60, height: 60, borderRadius: 22, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Moon size={30} color={C.primary} />
      </View>
      <Text style={{ fontSize: 19, fontWeight: '800', color: C.ink, marginTop: 12, textAlign: 'center' }}>{t('battle.cap.title')}</Text>
      <Text style={{ fontSize: 13.5, color: C.muted, marginTop: 6, textAlign: 'center', lineHeight: 20 }}>{t('battle.cap.body', { n: num(m.limit) })}</Text>
      <Badge text={t('battle.cap.back', { time: until(m.resetsAt) })} tone="indigo" />
      <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 14 }}>
        <Button title={t('battle.cap.revise')} icon={BookX} onPress={() => router.push('/mistakes')} />
        <Button title={t('battle.cap.test')} variant="soft" icon={ClipboardList} onPress={() => router.push('/(tabs)/tests')} />
      </View>
    </View>
  );
}
