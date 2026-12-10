import { useInfiniteQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import type { TestKind } from '@eg/api';
import { Reveal } from '@/anim';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { TestRow } from '@/test-row';
import { Button, Empty, ErrorBox, Screen, ScreenHeader, Skeleton } from '@/ui';

/** A plain, ordered list of tests for any box of the Test tab (papers of a full-length test, topic sets, live tests, special tests). */
export default function BrowseList() {
  const p = useLocalSearchParams<{ kind?: TestKind; kinds?: string; area?: string; topic?: string; subject?: string; order?: 'sort' | 'new'; name?: string; title?: string }>();
  const { t } = useI18n();
  const { api } = useAuth();
  const title = p.name ? String(p.name) : p.title === 'live' ? t('th.live.title') : p.title === 'special' ? t('th.special') : t('th.pick');
  const q = useInfiniteQuery({
    queryKey: ['browse', p.kind, p.kinds, p.area, p.topic, p.subject, p.order],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => api.tests({ kind: p.kind, kinds: p.kinds, area: p.area, topicCode: p.topic, subjectCode: p.subject, order: p.order, page: pageParam, pageSize: 40 }),
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
  });
  const items = useMemo(() => q.data?.pages.flatMap((x) => x.items) ?? [], [q.data]);
  return (
    <Screen header={<ScreenHeader title={title} subtitle={p.topic ? t('th.topicSets') : p.subject ? t('th.tab.papers') : undefined} />} refreshing={q.isRefetching && !q.isFetchingNextPage} onRefresh={() => void q.refetch()}>
      {q.isLoading ? <><Skeleton /><Skeleton /><Skeleton /></> : q.isError ? <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => void q.refetch()} /> : items.length === 0 ? <Empty text={t('th.empty')} /> : (
        <>
          {items.map((x, i) => <Reveal key={x.id} delay={Math.min(i, 6) * 40}><TestRow test={x} /></Reveal>)}
          {q.hasNextPage ? <Button title={t('mk.more')} variant="soft" loading={q.isFetchingNextPage} onPress={() => void q.fetchNextPage()} /> : null}
        </>
      )}
    </Screen>
  );
}
