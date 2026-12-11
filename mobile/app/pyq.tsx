import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Lock, ScrollText } from 'lucide-react-native';
import { View } from 'react-native';
import type { Exam } from '@eg/api';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { C } from '@/theme';
import { Button, Badge, Card, Empty, ErrorBox, Row, Screen, ScreenHeader, Section, Skeleton, Sticker, T } from '@/ui';

function SyllabusLink({ exam }: { exam: Exam }) {
  const { t, b } = useI18n();
  const { api } = useAuth();
  const pre = useQuery({ queryKey: ['syllabus', exam.id, 'prelims'], queryFn: () => api.syllabus(exam.id, 'prelims'), staleTime: 10 * 60_000 });
  const mains = useQuery({ queryKey: ['syllabus', exam.id, 'mains'], queryFn: () => api.syllabus(exam.id, 'mains'), enabled: exam.hasMains, staleTime: 10 * 60_000 });
  const stages = [
    { st: 'prelims' as const, ok: (pre.data?.papers.length ?? 0) > 0, tone: 'mint' as const },
    { st: 'mains' as const, ok: (mains.data?.papers.length ?? 0) > 0, tone: 'pink' as const },
  ].filter((x) => x.ok);
  return (
    <>
      {stages.map((x) => (
        <Card key={x.st} style={{ marginBottom: 10 }} onPress={() => router.push(`/syllabus?exam=${exam.id}&stage=${x.st}`)}>
          <Row>
            <Sticker icon={ScrollText} tone={x.tone} size={46} />
            <View style={{ flex: 1 }}>
              <T v="h3">{t('pyq.syllabus.open', { s: b(exam.shortEn, exam.shortHi) })}</T>
              <T v="small">{t(x.st === 'prelims' ? 'pyq.stage.prelims' : 'pyq.stage.mains')} · {t('pyq.syllabus.sub')}</T>
            </View>
          </Row>
        </Card>
      ))}
    </>
  );
}

export default function Pyq() {
  const { t, b, num } = useI18n();
  const { api } = useAuth();
  const q = useQuery({ queryKey: ['pyq'], queryFn: () => api.pyq() });
  const exams = useQuery({ queryKey: ['exams'], queryFn: () => api.exams(), staleTime: 10 * 60_000 });
  const patterns = (exams.data ?? []).filter((e) => e.papers.length > 0);
  return (
    <Screen refreshing={q.isRefetching} onRefresh={() => void q.refetch()} header={<ScreenHeader title={t('app.learn.pyq')} subtitle={t('app.learn.pyq.sub')} />}>
      {patterns.length > 0 ? (
        <Section title={t('pyq.pattern')}>
          {patterns.map((e) => <SyllabusLink key={e.id} exam={e} />)}
          {patterns.map((e) => (
            <Card key={e.id} style={{ marginBottom: 10, gap: 10 }}>
              <T v="h3">{b(e.nameEn, e.nameHi)}</T>
              {(['prelims', 'mains', 'interview'] as const).map((st) => {
                const ps = e.papers.filter((p) => p.stage === st);
                if (!ps.length) return null;
                return (
                  <View key={st} style={{ gap: 8 }}>
                    <Badge text={t(st === 'prelims' ? 'pyq.stage.prelims' : st === 'mains' ? 'pyq.stage.mains' : 'pyq.stage.interview')} tone={st === 'prelims' ? 'mint' : st === 'mains' ? 'pink' : 'gold'} />
                    {ps.map((p) => (
                      <View key={p.id} style={{ backgroundColor: C.primarySofter, borderRadius: 14, padding: 10, gap: 2 }}>
                        <T v="h3" style={{ fontSize: 14 }}>{b(p.nameEn, p.nameHi)}</T>
                        <T v="small">{p.questionCount > 0 ? t('pyq.pattern.row', { q: num(p.questionCount), m: num(p.totalMarks), d: num(p.durationMin) }) : p.durationMin > 0 ? t('pyq.pattern.row2', { m: num(p.totalMarks), d: num(p.durationMin) }) : t('pyq.pattern.marks', { m: num(p.totalMarks) })}</T>
                        {p.questionCount > 0 ? <T v="small">{p.negativeFraction > 0 ? t('pyq.pattern.neg', { n: num(Math.round(p.correctMarks * p.negativeFraction * 100) / 100) }) : t('pyq.pattern.noneg')}{p.qualifyingPct != null ? ` · ${t('pyq.pattern.qual', { n: num(p.qualifyingPct) })}` : ''}</T> : null}
                      </View>
                    ))}
                  </View>
                );
              })}
            </Card>
          ))}
        </Section>
      ) : null}
      {(q.data?.years.length ?? 0) > 0 ? <T v="h2" style={{ marginBottom: 8 }}>{t('pyq.papers')}</T> : null}
      {q.isLoading ? <><Skeleton /><Skeleton /></> : q.isError ? <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => void q.refetch()} /> : (q.data?.years.length ?? 0) === 0 ? <Empty text={t('app.tests.empty')} /> : q.data!.years.map((y) => (
        <Section key={String(y.year)} title={y.year ? String(y.year) : '—'}>
          {y.papers.map((p) => (
            <Card key={p.id} style={{ marginBottom: 10 }} onPress={() => router.push(`/test/${p.id}`)}>
              <Row>
                <Sticker icon={p.locked ? Lock : ScrollText} tone={p.locked ? 'gold' : 'lilac'} size={50} />
                <View style={{ flex: 1, gap: 3 }}>
                  <T v="h3" numberOfLines={2}>{b(p.titleEn, p.titleHi)}</T>
                  <T v="small">{p.questionCount ? t('app.tests.q', { n: num(p.questionCount) }) : ''}{p.durationMin ? ` · ${t('app.tests.min', { n: p.durationMin })}` : ''}</T>
                </View>
                <Badge text={p.access === 'free' ? t('app.free') : t('app.paid')} tone={p.access === 'free' ? 'mint' : 'gold'} />
              </Row>
            </Card>
          ))}
        </Section>
      ))}
    </Screen>
  );
}
