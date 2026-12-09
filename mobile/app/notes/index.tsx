import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { BookOpen, Crown, Lock } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { useI18n, type MessageKey } from '@/lib/i18n';
import { C, shadow } from '@/theme';
import { Chip, Empty, ErrorBox, ProgressBar, Row, Screen, ScreenHeader, Skeleton, Sticker, T } from '@/ui';

type Stage = 'prelims' | 'mains';

/** Notes home: exam tabs, a Prelims / Mains switch, then one card per document in the student's language. */
export default function NotesHome() {
  const { t, b, num, lang } = useI18n();
  const { api } = useAuth();
  const [exam, setExam] = useState<string | undefined>();
  const [stage, setStage] = useState<Stage | undefined>();
  const [area, setArea] = useState<string | undefined>();
  const lib = useQuery({ queryKey: ['note-library', lang, exam, stage, area], queryFn: () => api.noteLibrary({ lang, exam, stage, area }), placeholderData: (prev) => prev });
  const d = lib.data;
  const books = d?.subjects ?? [];
  const card = (s: NonNullable<typeof d>['subjects'][number], i: number) => (
    <Pressable key={s.code} onPress={() => router.push(`/notes/s/${s.code}`)} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, backgroundColor: C.white, borderRadius: 22, padding: 14, marginBottom: 10, ...shadow.card })}>
      <Row>
        <Sticker icon={BookOpen} tone={(['indigo', 'mint', 'sky', 'pink', 'lilac', 'gold'] as const)[i % 6]} size={56} />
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
          {(d.exams ?? []).length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 10 }}>
              {(d.exams ?? []).map((e) => <Chip key={e.id} label={b(e.shortEn, e.shortHi)} active={d.exam === e.id} onPress={() => { setExam(e.id); setStage(undefined); setArea(undefined); }} />)}
            </ScrollView>
          ) : null}
          {(d.stages ?? []).length > 1 ? (
            <View style={{ flexDirection: 'row', backgroundColor: C.primarySoft, borderRadius: 16, padding: 4, marginBottom: 14 }}>
              {(d.stages ?? []).map((st) => (
                <Pressable key={st} onPress={() => { setStage(st); setArea(undefined); }} accessibilityRole="button" accessibilityState={{ selected: d.stage === st }} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: d.stage === st ? C.white : 'transparent' }}>
                  <Text style={{ fontWeight: '800', color: d.stage === st ? C.primaryDark : C.muted }}>{t(`app.notes.stage.${st}`)}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {(d.areas ?? []).length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
              <Chip label={t('na.all')} active={!d.area} onPress={() => setArea(undefined)} />
              {(d.areas ?? []).map((a) => <Chip key={a.area} label={t(`th.area.${a.area}` as MessageKey)} active={d.area === a.area} onPress={() => setArea(a.area)} />)}
            </ScrollView>
          ) : null}
          {books.length === 0 ? <Empty text={t('app.notes.noDocs')} /> : books.map((s, i) => card(s, i))}
        </>
      )}
    </Screen>
  );
}
