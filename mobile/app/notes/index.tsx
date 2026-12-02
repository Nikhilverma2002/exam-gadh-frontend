import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { BookOpen, CalendarDays, Crown, Lock } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { C, shadow } from '@/theme';
import { Chip, Empty, ErrorBox, ProgressBar, Row, Screen, ScreenHeader, Skeleton, Sticker, T } from '@/ui';

type Stage = 'prelims' | 'mains';

/** Notes home: exam tabs, a Prelims / Mains switch, then one card per document in the student's language. */
export default function NotesHome() {
  const { t, b, num, lang } = useI18n();
  const { api } = useAuth();
  const [exam, setExam] = useState<string | undefined>();
  const [stage, setStage] = useState<Stage | undefined>();
  const lib = useQuery({ queryKey: ['note-library', lang, exam, stage], queryFn: () => api.noteLibrary({ lang, exam, stage }), placeholderData: (prev) => prev });
  const d = lib.data;
  const books = (d?.subjects ?? []).filter((s) => s.category !== 'current_affairs');
  const ca = (d?.subjects ?? []).filter((s) => s.category === 'current_affairs');
  const card = (s: NonNullable<typeof d>['subjects'][number], i: number, tone: 'book' | 'ca') => (
    <Pressable key={s.code} onPress={() => router.push(`/notes/s/${s.code}`)} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, backgroundColor: C.white, borderRadius: 22, padding: 14, marginBottom: 10, ...shadow.card })}>
      <Row>
        <Sticker icon={tone === 'ca' ? CalendarDays : BookOpen} tone={tone === 'ca' ? 'peach' : (['indigo', 'mint', 'sky', 'pink', 'lilac', 'gold'] as const)[i % 6]} size={56} />
        <View style={{ flex: 1, gap: 6 }}>
          <T v="h3" numberOfLines={3}>{b(s.nameEn, s.nameHi)}</T>
          <T v="small">{t('app.notes.topicsCount', { n: num(s.topics.length) })} · {t('app.notes.progress', { a: num(s.completedCount), b: num(s.topics.length) })}</T>
          <ProgressBar value={s.completedCount} max={Math.max(s.topics.length, 1)} tone={C.mint} />
        </View>
      </Row>
    </Pressable>
  );
  return (
    <Screen refreshing={lib.isRefetching} onRefresh={() => void lib.refetch()} header={<ScreenHeader title={t('app.learn.notes')} subtitle={t('app.learn.notes.sub')} right={d ? (d.premium ? <Crown size={22} color="#E89A0C" /> : <Lock size={20} color={C.faint} />) : undefined} />}>
      {lib.isLoading ? <><Skeleton h={90} /><Skeleton h={90} /></> : lib.isError || !d ? <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => void lib.refetch()} /> : (
        <>
          {d.exams.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 10 }}>
              {d.exams.map((e) => <Chip key={e.id} label={b(e.shortEn, e.shortHi)} active={d.exam === e.id} onPress={() => { setExam(e.id); setStage(undefined); }} />)}
            </ScrollView>
          ) : null}
          {d.stages.length > 1 ? (
            <View style={{ flexDirection: 'row', backgroundColor: C.primarySoft, borderRadius: 16, padding: 4, marginBottom: 14 }}>
              {d.stages.map((st) => (
                <Pressable key={st} onPress={() => setStage(st)} accessibilityRole="button" accessibilityState={{ selected: d.stage === st }} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: d.stage === st ? C.white : 'transparent' }}>
                  <Text style={{ fontWeight: '800', color: d.stage === st ? C.primaryDark : C.muted }}>{t(`app.notes.stage.${st}`)}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {books.length === 0 && ca.length === 0 ? <Empty text={t('app.notes.noDocs')} /> : null}
          {books.length ? <><T v="label" style={{ marginBottom: 8 }}>{t('app.notes.books').toUpperCase()}</T>{books.map((s, i) => card(s, i, 'book'))}</> : null}
          {ca.length ? <><T v="label" style={{ marginBottom: 8, marginTop: 8 }}>{t('app.notes.ca').toUpperCase()}</T>{ca.map((s, i) => card(s, i, 'ca'))}</> : null}
        </>
      )}
    </Screen>
  );
}
