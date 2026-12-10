import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { BookMarked, ChevronRight, Lock, Search, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import type { CaItem } from '@eg/api';
import { Reveal } from '@/anim';
import { dayLabel, istToday, monthLabel, monthRange, parseSummary, tagLabel } from '@/ca-utils';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { stripMarks } from '@/rich';
import { C, shadow } from '@/theme';
import { Button, Chip, Empty, ErrorBox, Row, Screen, ScreenHeader, Skeleton, T } from '@/ui';

const ACCENT: Record<string, string> = { CG: '#EE6A2F', NAT: '#4A2FD1' };

/** Current affairs, the way readers expect it: region, month, subject chips, then news grouped by day (newest first). */
export default function CaHome() {
  const { t, num, lang } = useI18n();
  const { api } = useAuth();
  const [region, setRegion] = useState<'CG' | 'NAT'>('CG');
  const [month, setMonth] = useState<string | undefined>();
  const [topic, setTopic] = useState<string | undefined>();
  const [searching, setSearching] = useState(false);
  const [text, setText] = useState('');
  const [term, setTerm] = useState('');
  useEffect(() => { const id = setTimeout(() => setTerm(text.trim().length >= 2 ? text.trim() : ''), 300); return () => clearTimeout(id); }, [text]);

  const regionFacets = useQuery({ queryKey: ['ca-facets', region], queryFn: () => api.caFacets({ category: region }) });
  const months = regionFacets.data?.months ?? [];
  const active = term ? undefined : month ?? months[0]?.month;
  const facets = useQuery({ queryKey: ['ca-facets', region, active], queryFn: () => api.caFacets({ category: region, month: active }), enabled: !!active });
  const range = active ? monthRange(active) : undefined;
  const feed = useInfiniteQuery({
    queryKey: ['ca-feed', region, active, topic, term],
    initialPageParam: 1,
    enabled: !!term || !!active,
    queryFn: ({ pageParam }) => api.ca({ category: region, topic, q: term || undefined, from: range?.from, to: range?.to, order: 'new', page: pageParam, pageSize: 30 }),
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
  });
  const items = useMemo(() => feed.data?.pages.flatMap((p) => p.items) ?? [], [feed.data]);
  const days = useMemo(() => {
    const m = new Map<string, CaItem[]>();
    for (const i of items) m.set(i.date, [...(m.get(i.date) ?? []), i]);
    return [...m.entries()];
  }, [items]);
  const today = istToday();
  const yesterday = istToday(new Date(Date.now() - 86_400_000));
  const heading = (d: string) => (d === today ? `${t('ca.today')} · ${dayLabel(d, lang)}` : d === yesterday ? `${t('ca.yesterday')} · ${dayLabel(d, lang)}` : `${dayLabel(d, lang)} ${d.slice(0, 4)}`);
  const cats = facets.data?.categories ?? [];
  const accent = ACCENT[region];

  return (
    <Screen
      refreshing={feed.isRefetching && !feed.isFetchingNextPage}
      onRefresh={() => { void regionFacets.refetch(); void feed.refetch(); }}
      keyboardShouldPersistTaps="handled"
      header={<ScreenHeader title={t('app.learn.ca')} subtitle={t('app.learn.ca.sub')} right={<Pressable onPress={() => { setSearching((v) => !v); setText(''); }} accessibilityRole="button" accessibilityLabel={t('ca.searchph')} hitSlop={8} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>{searching ? <X size={20} color={C.primaryDark} /> : <Search size={20} color={C.primaryDark} />}</Pressable>} />}
    >
      {searching ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.white, borderRadius: 18, paddingHorizontal: 14, marginBottom: 12, ...shadow.card }}>
          <Search size={18} color={C.primary} />
          <TextInput autoFocus value={text} onChangeText={setText} placeholder={t('ca.searchph')} placeholderTextColor={C.faint} returnKeyType="search" autoCorrect={false} style={{ flex: 1, fontSize: 15.5, color: C.ink, paddingVertical: 12 }} />
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', backgroundColor: C.primarySoft, borderRadius: 16, padding: 4, marginBottom: 12 }}>
        {(['CG', 'NAT'] as const).map((r) => (
          <Pressable key={r} onPress={() => { setRegion(r); setMonth(undefined); setTopic(undefined); }} accessibilityRole="button" accessibilityState={{ selected: region === r }} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: region === r ? C.white : 'transparent' }}>
            <Text style={{ fontWeight: '800', color: region === r ? ACCENT[r] : C.muted }}>{t(`ca.region.${r}` as never)}</Text>
          </Pressable>
        ))}
      </View>

      {!term && months.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 10 }}>
          {months.map((m) => <Chip key={m.month} label={`${monthLabel(m.month, lang)} · ${num(m.count)}`} active={active === m.month} onPress={() => { setMonth(m.month); setTopic(undefined); }} />)}
        </ScrollView>
      ) : null}
      {!term && cats.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
          <Chip label={t('ca.all')} active={!topic} onPress={() => setTopic(undefined)} />
          {cats.map((c) => <Chip key={c.topic} label={`${tagLabel(c.label, lang)} · ${num(c.n)}`} active={topic === c.topic} onPress={() => setTopic(c.topic)} />)}
        </ScrollView>
      ) : null}

      {regionFacets.isLoading || feed.isLoading ? <><Skeleton h={96} /><Skeleton h={96} /><Skeleton h={96} /></> : regionFacets.isError || feed.isError ? <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => { void regionFacets.refetch(); void feed.refetch(); }} /> : days.length === 0 ? <Empty text={term ? t('th.search.none') : t('ca.empty.month')} /> : (
        <>
          {days.map(([d, list]) => (
            <Reveal key={d}>
              <Row style={{ marginTop: 6, marginBottom: 8, justifyContent: 'space-between' }}>
                <T v="label">{heading(d).toUpperCase()}</T>
                <T v="small">{t('ca.news', { n: num(list.length) })}</T>
              </Row>
              {list.map((c) => {
                const point = parseSummary(lang === 'hi' ? c.summaryHi : c.summaryEn).points[0];
                const cat = tagLabel(c.tags[0], lang);
                return (
                  <Pressable key={c.id} onPress={() => router.push(`/ca/${c.id}` as never)} accessibilityRole="button" style={({ pressed }) => ({ marginBottom: 10, transform: [{ scale: pressed ? 0.985 : 1 }] })}>
                    <View style={{ backgroundColor: C.white, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14, borderLeftWidth: 4, borderLeftColor: accent, ...shadow.card }}>
                      {cat ? <Text numberOfLines={1} style={{ fontSize: 11.5, fontWeight: '800', color: accent, marginBottom: 4 }}>{cat.toUpperCase()}</Text> : null}
                      <Text numberOfLines={3} style={{ fontSize: 15.5, fontWeight: '800', color: C.ink, lineHeight: 21 }}>{lang === 'hi' ? c.titleHi : c.titleEn}</Text>
                      {point && !c.locked ? <Text numberOfLines={2} style={{ fontSize: 13, color: C.muted, lineHeight: 18, marginTop: 5 }}>{stripMarks(point)}</Text> : null}
                      <Row style={{ marginTop: 8, justifyContent: 'flex-end' }}>
                        {c.locked ? <Lock size={14} color={C.faint} /> : null}
                        <ChevronRight size={17} color={C.faint} />
                      </Row>
                    </View>
                  </Pressable>
                );
              })}
            </Reveal>
          ))}
          {feed.hasNextPage ? <Button title={t('ca.more')} variant="soft" loading={feed.isFetchingNextPage} onPress={() => void feed.fetchNextPage()} /> : null}
        </>
      )}

      <Pressable onPress={() => router.push('/ca/library' as never)} accessibilityRole="button" style={({ pressed }) => ({ marginTop: 20, opacity: pressed ? 0.85 : 1 })}>
        <View style={{ backgroundColor: C.white, borderRadius: 20, padding: 14, ...shadow.card }}>
          <Row>
            <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}><BookMarked size={21} color={C.primary} /></View>
            <View style={{ flex: 1 }}>
              <T v="h3" style={{ fontSize: 15 }}>{t('ca.material')}</T>
              <T v="small">{t('ca.material.sub')}</T>
            </View>
            <ChevronRight size={19} color={C.faint} />
          </Row>
        </View>
      </Pressable>
    </Screen>
  );
}
