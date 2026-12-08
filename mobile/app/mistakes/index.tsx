import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BookX, CheckCircle2, ChevronDown, ChevronUp, Crown, Lock, Sparkles } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import type { MistakeItem } from '@eg/api';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { Options, QuestionBody, type QuestionLike } from '@/question';
import { RichText } from '@/rich';
import { C, shadow } from '@/theme';
import { Badge, Button, Card, Chip, Empty, ErrorBox, ProgressBar, Row, Screen, ScreenHeader, Skeleton, T } from '@/ui';

function MistakeCard({ m }: { m: MistakeItem }) {
  const { t, b, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const q: QuestionLike = { type: m.type as QuestionLike['type'], en: (m.en ?? undefined) as QuestionLike['en'], hi: (m.hi ?? undefined) as QuestionLike['hi'], passage: m.passage };
  const why = (lang === 'hi' ? m.hi?.explanation ?? m.en?.explanation : m.en?.explanation ?? m.hi?.explanation) ?? null;
  return (
    <View style={{ backgroundColor: C.white, borderRadius: 24, padding: 16, marginBottom: 12, ...shadow.card }}>
      <Row gap={6} style={{ flexWrap: 'wrap', marginBottom: 10 }}>
        {m.topicEn || m.topicHi ? <Badge text={b(m.topicEn, m.topicHi)} tone="indigo" /> : null}
        <Badge text={m.mastered ? t('mk.mastered') : t('mk.wrongTimes', { n: m.wrongCount })} tone={m.mastered ? 'mint' : 'red'} />
        <Badge text={m.source === 'battle' ? t('mk.source.battle') : t('mk.source.test')} tone="gray" />
      </Row>
      <QuestionBody q={q} lang={lang} />
      <View style={{ marginTop: 12 }}>
        <Options q={q} lang={lang} selected={null} correct={m.correctOption} />
      </View>
      {why ? (
        <>
          <Button title={t('mk.why')} variant="ghost" small icon={open ? ChevronUp : ChevronDown} onPress={() => setOpen((v) => !v)} style={{ marginTop: 8 }} />
          {open ? <View style={{ backgroundColor: C.primarySofter, borderRadius: 14, padding: 12 }}><RichText text={why} style={{ fontSize: 14.5, lineHeight: 22, color: C.ink2 }} /></View> : null}
        </>
      ) : null}
    </View>
  );
}

/** The mistake notebook: every question the student got wrong (5 for free students), and a revision test built from them. */
export default function Mistakes() {
  const { t, num } = useI18n();
  const { api } = useAuth();
  const qc = useQueryClient();
  const [state, setState] = useState<'pending' | 'mastered'>('pending');
  const q = useInfiniteQuery({
    queryKey: ['mistakes', state],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => api.mistakes({ state, offset: pageParam, limit: 20 }),
    getNextPageParam: (last) => (last.offset + last.items.length < last.shown ? last.offset + last.items.length : undefined),
  });
  const head = q.data?.pages[0];
  const items = useMemo(() => q.data?.pages.flatMap((p) => p.items) ?? [], [q.data]);
  const start = useMutation({
    mutationFn: () => api.startMistakeRevision(head?.revisionSize ?? 10),
    onSuccess: (r) => {
      void qc.invalidateQueries({ queryKey: ['progress'] });
      router.push(`/test/${r.testId}`);
    },
    onError: () => Alert.alert(t('mk.start.fail')),
  });
  return (
    <Screen header={<ScreenHeader title={t('mk.title')} subtitle={t('mk.sub')} />} refreshing={q.isRefetching && !q.isFetchingNextPage} onRefresh={() => void q.refetch()}>
      {q.isLoading ? <><Skeleton h={130} /><Skeleton /></> : q.isError || !head ? <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => void q.refetch()} /> : (
        <>
          <LinearGradient colors={['#FF8A00', '#E52E4D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 28, padding: 18, ...shadow.lift }}>
            <Row>
              <View style={{ width: 54, height: 54, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}><BookX size={28} color={C.white} /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: C.white, fontSize: 18, fontWeight: '800' }}>{t('mk.revise.title')}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 13, marginTop: 2 }}>
                  {head.canRevise ? t('mk.revise.ready', { n: num(head.revisionSize) }) : t('mk.revise.locked', { n: num(head.minForRevision), have: num(head.pending) })}
                </Text>
              </View>
            </Row>
            {head.canRevise ? (
              <>
                <Button title={t('mk.revise.cta')} variant="accent" icon={Sparkles} loading={start.isPending} onPress={() => start.mutate()} style={{ marginTop: 14 }} />
                {!head.premium ? <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, textAlign: 'center', marginTop: 8 }}>{t('mk.revise.free', { n: num(head.freeVisible) })}</Text> : null}
              </>
            ) : (
              <View style={{ marginTop: 14 }}><ProgressBar value={Math.min(head.pending, head.minForRevision)} max={head.minForRevision} tone="#FFD36B" /></View>
            )}
          </LinearGradient>

          <Row gap={8} style={{ marginTop: 16, marginBottom: 14 }}>
            <Chip label={`${t('mk.pending')} · ${num(head.pending)}`} active={state === 'pending'} onPress={() => setState('pending')} />
            <Chip label={`${t('mk.mastered')} · ${num(head.mastered)}`} active={state === 'mastered'} onPress={() => setState('mastered')} />
          </Row>

          {items.length === 0 ? (
            <Empty text={state === 'pending' ? t('mk.empty') : t('mk.empty.mastered')} />
          ) : (
            items.map((m) => <MistakeCard key={m.questionId} m={m} />)
          )}
          {q.hasNextPage ? <Button title={t('mk.more')} variant="soft" loading={q.isFetchingNextPage} onPress={() => void q.fetchNextPage()} /> : null}

          {head.locked > 0 ? (
            <Card style={{ marginTop: 6, alignItems: 'center', gap: 8, borderWidth: 1.5, borderColor: C.gold }}>
              <View style={{ width: 48, height: 48, borderRadius: 18, backgroundColor: C.goldSoft, alignItems: 'center', justifyContent: 'center' }}><Lock size={24} color="#A86A00" /></View>
              <T v="h3" center>{t('mk.locked.title', { n: num(head.locked) })}</T>
              <T v="small" center>{t('mk.locked.body')}</T>
              <Button title={t('mk.locked.cta')} variant="accent" icon={Crown} onPress={() => router.push('/plans')} style={{ alignSelf: 'stretch', marginTop: 4 }} />
            </Card>
          ) : null}
          {state === 'mastered' && items.length > 0 ? <View style={{ alignItems: 'center', marginTop: 8 }}><CheckCircle2 size={22} color={C.success} /></View> : null}
        </>
      )}
    </Screen>
  );
}
