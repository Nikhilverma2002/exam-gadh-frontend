import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronRight, Layers } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { SyllabusArea } from '@eg/api';
import { Reveal } from '@/anim';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { TestRow } from '@/test-row';
import { C, shadow } from '@/theme';
import { Badge, Chip, Empty, ErrorBox, ProgressBar, Row, Screen, ScreenHeader, Skeleton } from '@/ui';
import { areaKey } from '../subject';

/** One syllabus area: its Subject Test Papers, and its topics with their Topic-wise Test Sets. */
export default function AreaScreen() {
  const { area } = useLocalSearchParams<{ area: SyllabusArea }>();
  const { t, b, num } = useI18n();
  const { api } = useAuth();
  const [tab, setTab] = useState<'papers' | 'topics'>('topics');
  const papers = useQuery({ queryKey: ['area-papers', area], queryFn: () => api.tests({ kind: 'subject', area, order: 'sort', pageSize: 50 }), enabled: tab === 'papers' });
  const topics = useQuery({ queryKey: ['area-topics', area], queryFn: () => api.areaTopics(area), enabled: tab === 'topics' });
  return (
    <Screen header={<ScreenHeader title={t(areaKey(area))} subtitle={tab === 'papers' ? t('th.papers.sub') : t('th.topicSets')} />}>
      <Row gap={8} style={{ marginBottom: 14 }}>
        <Chip label={t('th.tab.topics')} active={tab === 'topics'} onPress={() => setTab('topics')} />
        <Chip label={t('th.tab.papers')} active={tab === 'papers'} onPress={() => setTab('papers')} />
      </Row>
      {tab === 'papers' ? (
        papers.isLoading ? <><Skeleton /><Skeleton /></> : papers.isError ? <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => void papers.refetch()} /> : (papers.data?.items.length ?? 0) === 0 ? <Empty text={t('th.empty')} /> : papers.data!.items.map((x, i) => <Reveal key={x.id} delay={Math.min(i, 6) * 40}><TestRow test={x} /></Reveal>)
      ) : topics.isLoading ? (
        <><Skeleton /><Skeleton /></>
      ) : topics.isError ? (
        <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => void topics.refetch()} />
      ) : (topics.data?.length ?? 0) === 0 ? (
        <Empty text={t('th.empty')} />
      ) : (
        topics.data!.map((x) => (
          <Pressable key={x.topicCode} onPress={() => router.push(`/browse/list?kind=topic&area=${area}&topic=${x.topicCode}&order=sort&name=${encodeURIComponent(b(x.nameEn, x.nameHi))}` as never)} accessibilityRole="button" style={({ pressed }) => ({ marginBottom: 10, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
            <View style={{ backgroundColor: C.white, borderRadius: 22, padding: 14, ...shadow.card }}>
              <Row>
                <View style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}><Layers size={22} color={C.primary} /></View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text numberOfLines={2} style={{ fontSize: 15, fontWeight: '800', color: C.ink }}>{b(x.nameEn, x.nameHi)}</Text>
                  <Row gap={6}>
                    <Badge text={t('th.topic.sets', { n: num(x.sets) })} tone="indigo" />
                    {x.free ? <Badge text={t('th.free', { n: num(x.free) })} tone="mint" /> : null}
                  </Row>
                </View>
                <ChevronRight size={20} color={C.faint} />
              </Row>
              {x.attempted > 0 ? <View style={{ marginTop: 10 }}><ProgressBar value={x.attempted} max={x.sets} tone={C.primary} /></View> : null}
            </View>
          </Pressable>
        ))
      )}
    </Screen>
  );
}
