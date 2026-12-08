import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BookX, ChevronRight, Star } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import type { Progress } from '@eg/api';
import { useI18n, type MessageKey } from '@/lib/i18n';
import { C, shadow } from '@/theme';
import { Badge, ProgressBar, Row } from '@/ui';

const BANDS = ['beginner', 'learner', 'skilled', 'expert', 'master'] as const;
const FROM = [0, 25, 45, 65, 80, 100];

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 16, paddingVertical: 10, alignItems: 'center' }}>
      <Text style={{ color: C.white, fontSize: 18, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '600', marginTop: 1 }}>{label}</Text>
    </View>
  );
}

/** The student's rating (0-100) from accuracy, test scores and fixed mistakes, with the band, a progress bar and the numbers behind it. */
export function RatingCard({ p }: { p: Progress }) {
  const { t, num } = useI18n();
  const idx = p.band ? BANDS.indexOf(p.band) : -1;
  const bandName = p.band ? t(`rt.band.${p.band}` as MessageKey) : '';
  const lo = idx >= 0 ? FROM[idx] : 0;
  const hi = idx >= 0 ? FROM[idx + 1] : 25;
  const within = p.rating !== null ? Math.round(((p.rating - lo) / Math.max(1, hi - lo)) * 100) : 0;
  const max = Math.max(100, ...p.trend);
  return (
    <LinearGradient colors={['#2B1C86', '#5A3DF0', '#8A76FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 30, padding: 20, ...shadow.lift }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '800', letterSpacing: 0.3 }}>{t('rt.title').toUpperCase()}</Text>
        {p.provisional && p.rating !== null ? <Badge text="~" tone="gold" /> : null}
      </Row>
      {p.rating === null ? (
        <Text style={{ color: C.white, fontSize: 15, marginTop: 10, lineHeight: 22 }}>{t('rt.none')}</Text>
      ) : (
        <>
          <Row gap={16} style={{ marginTop: 10, alignItems: 'center' }}>
            <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: C.white, fontSize: 38, fontWeight: '800' }}>{num(p.rating)}</Text>
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ color: C.white, fontSize: 22, fontWeight: '800' }}>{bandName}</Text>
              <Row gap={3}>
                {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={20} color="#FFD36B" fill={i <= p.stars ? '#FFD36B' : 'transparent'} />)}
              </Row>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12.5 }}>{p.nextBand && p.pointsToNext !== null ? t('rt.next', { n: num(p.pointsToNext), band: t(`rt.band.${p.nextBand}` as MessageKey) }) : t('rt.top')}</Text>
            </View>
          </Row>
          <View style={{ marginTop: 14 }}><ProgressBar value={Math.max(4, within)} max={100} tone="#FFD36B" /></View>
        </>
      )}
      <Row gap={8} style={{ marginTop: 16 }}>
        <Stat value={p.accuracyPct === null ? '–' : `${num(p.accuracyPct)}%`} label={t('rt.accuracy')} />
        <Stat value={num(p.testsTaken)} label={t('rt.tests')} />
        <Stat value={p.avgTestPct === null ? '–' : `${num(p.avgTestPct)}%`} label={t('rt.avg')} />
        <Stat value={num(p.questionsAnswered)} label={t('rt.questions')} />
      </Row>
      {p.trend.length > 1 ? (
        <View style={{ marginTop: 14 }}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11.5, fontWeight: '700', marginBottom: 6 }}>{t('rt.trend')}</Text>
          <Row gap={5} style={{ alignItems: 'flex-end', height: 44 }}>
            {p.trend.map((v, i) => <View key={i} style={{ flex: 1, height: Math.max(5, (v / max) * 44), borderRadius: 6, backgroundColor: i === p.trend.length - 1 ? '#FFD36B' : 'rgba(255,255,255,0.45)' }} />)}
          </Row>
        </View>
      ) : null}
      <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11.5, marginTop: 12 }}>{p.provisional && p.rating !== null ? t('rt.provisional') : t('rt.how')}</Text>
    </LinearGradient>
  );
}

/** The mistake notebook on the profile: how many to fix, how many mastered, the weakest topics. */
export function MistakeSummary({ p }: { p: Progress }) {
  const { t, b, num } = useI18n();
  return (
    <Pressable onPress={() => router.push('/mistakes')} accessibilityRole="button" accessibilityLabel={t('mk.title')} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <View style={{ backgroundColor: C.white, borderRadius: 26, padding: 16, ...shadow.card }}>
        <Row>
          <LinearGradient colors={['#FF8A00', '#E52E4D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}>
            <BookX size={26} color={C.white} />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16.5, fontWeight: '800', color: C.ink }}>{t('mk.title')}</Text>
            <Text style={{ fontSize: 12.5, color: C.muted, marginTop: 2 }}>{t('mk.card.sub', { pending: num(p.mistakes.pending), mastered: num(p.mistakes.mastered) })}</Text>
          </View>
          <ChevronRight size={20} color={C.faint} />
        </Row>
        {p.mistakes.weakTopics.length ? (
          <View style={{ marginTop: 12 }}>
            <Text style={{ fontSize: 11.5, fontWeight: '800', color: C.muted, marginBottom: 6 }}>{t('mk.weak')}</Text>
            <Row gap={6} style={{ flexWrap: 'wrap' }}>
              {p.mistakes.weakTopics.map((w) => <Badge key={w.topicCode} text={`${b(w.nameEn, w.nameHi)} · ${num(w.count)}`} tone="pink" />)}
            </Row>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
