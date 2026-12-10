import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ChevronRight, Layers, Library, Search, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { TestRow } from '@/test-row';
import { C, shadow } from '@/theme';
import { Empty, Row, Screen, ScreenHeader, Skeleton, T } from '@/ui';
import { areaKey } from './subject';

/** Search the Test tab: subjects, topics (chapters) and individual tests, in English or Hindi. */
export default function TestSearch() {
  const { t, b, num } = useI18n();
  const { api } = useAuth();
  const [text, setText] = useState('');
  const [term, setTerm] = useState('');
  useEffect(() => { const id = setTimeout(() => setTerm(text.trim()), 250); return () => clearTimeout(id); }, [text]);
  const on = term.length >= 2;
  const found = useQuery({ queryKey: ['test-search', term], queryFn: () => api.searchTests(term), enabled: on });
  const tests = useQuery({ queryKey: ['test-search-tests', term], queryFn: () => api.tests({ q: term, pageSize: 20, order: 'sort' }), enabled: on });
  const subjects = found.data?.subjects ?? [];
  const topics = found.data?.topics ?? [];
  const items = tests.data?.items ?? [];
  const loading = on && (found.isLoading || tests.isLoading);
  const none = on && !loading && !subjects.length && !topics.length && !items.length;
  return (
    <Screen header={<ScreenHeader title={t('th.search')} />} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.white, borderRadius: 18, paddingHorizontal: 14, marginBottom: 14, ...shadow.card }}>
        <Search size={19} color={C.primary} />
        <TextInput autoFocus value={text} onChangeText={setText} placeholder={t('th.search.hint')} placeholderTextColor={C.faint} returnKeyType="search" autoCorrect={false} accessibilityLabel={t('th.search')} style={{ flex: 1, fontSize: 15.5, color: C.ink, paddingVertical: 13 }} />
        {text ? <Pressable onPress={() => setText('')} accessibilityRole="button" accessibilityLabel={t('zoom.close')} hitSlop={10}><X size={19} color={C.muted} /></Pressable> : null}
      </View>
      {!on ? <Empty text={t('th.search.hint')} /> : loading ? <><Skeleton h={70} /><Skeleton h={70} /></> : none ? <Empty text={t('th.search.none')} /> : (
        <>
          {subjects.length ? <T v="label" style={{ marginBottom: 8 }}>{t('th.search.subjects').toUpperCase()}</T> : null}
          {subjects.map((x) => (
            <Pressable key={x.code} onPress={() => router.push(`/browse/sub/${x.code}?area=${x.area}` as never)} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, backgroundColor: C.white, borderRadius: 18, padding: 13, marginBottom: 8, ...shadow.card })}>
              <Row>
                <Library size={22} color={C.primary} />
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={2} style={{ fontSize: 14.5, fontWeight: '800', color: C.ink }}>{b(x.nameEn, x.nameHi)}</Text>
                  <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{t(areaKey(x.area))} · {t('th.subj.count', { p: num(x.papers), s: num(x.sets) })}</Text>
                </View>
                <ChevronRight size={18} color={C.faint} />
              </Row>
            </Pressable>
          ))}
          {topics.length ? <T v="label" style={{ marginTop: 10, marginBottom: 8 }}>{t('th.search.topics').toUpperCase()}</T> : null}
          {topics.map((x) => (
            <Pressable key={x.topicCode} onPress={() => router.push(`/browse/list?kind=topic&area=${x.area}&topic=${x.topicCode}&order=sort&name=${encodeURIComponent(b(x.nameEn, x.nameHi))}` as never)} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, backgroundColor: C.white, borderRadius: 18, padding: 13, marginBottom: 8, ...shadow.card })}>
              <Row>
                <Layers size={22} color={C.primary} />
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={3} style={{ fontSize: 14.5, fontWeight: '800', color: C.ink }}>{b(x.nameEn, x.nameHi)}</Text>
                  <Text numberOfLines={2} style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{b(x.subjectEn, x.subjectHi)} · {t('th.topic.sets', { n: num(x.sets) })}</Text>
                </View>
                <ChevronRight size={18} color={C.faint} />
              </Row>
            </Pressable>
          ))}
          {items.length ? <T v="label" style={{ marginTop: 10, marginBottom: 8 }}>{t('th.search.tests').toUpperCase()}</T> : null}
          {items.map((x) => <TestRow key={x.id} test={x} />)}
        </>
      )}
    </Screen>
  );
}
