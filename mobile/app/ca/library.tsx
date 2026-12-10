import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Check, ChevronRight, Lock, Newspaper } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { CaNote } from '@eg/api';
import { Reveal } from '@/anim';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { C, shadow } from '@/theme';
import { Chip, Empty, ErrorBox, ProgressBar, Row, Screen, ScreenHeader, Skeleton, T } from '@/ui';

/** Study material behind the current-affairs feed: topic-wise notes and the long monthly digests (full month in one document). */
export default function CaLibrary() {
  const { t, b, date, num, lang } = useI18n();
  const { api } = useAuth();
  const [region, setRegion] = useState<'CG' | 'NAT'>('CG');
  const lib = useQuery({ queryKey: ['ca-library', lang], queryFn: () => api.caLibrary({ lang }) });
  const regions = lib.data?.regions ?? [];
  const r = regions.find((x) => x.region === region) ?? regions[0];
  const premium = !!lib.data?.premium;
  const open = (n: CaNote) => router.push(`/notes/${n.id}`);
  return (
    <Screen refreshing={lib.isRefetching} onRefresh={() => { void lib.refetch(); }} header={<ScreenHeader title={t('ca.material')} subtitle={t('ca.material.sub')} />}>
      <Row gap={8} style={{ marginBottom: 14 }}>
        <Chip label={t('ca.region.CG')} active={(r?.region ?? region) === 'CG'} onPress={() => setRegion('CG')} />
        <Chip label={t('ca.region.NAT')} active={(r?.region ?? region) === 'NAT'} onPress={() => setRegion('NAT')} />
      </Row>

      {lib.isLoading ? <><Skeleton h={110} /><Skeleton h={160} /></> : lib.isError ? <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => void lib.refetch()} /> : !r ? <Empty text={t('ca.empty')} /> : (
        <Reveal>
          <LinearGradient colors={region === 'CG' ? ['#FF9D5C', '#EE6A2F'] : ['#6FD3F2', '#1B94C4']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 28, padding: 18, ...shadow.lift }}>
            <Row>
              <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' }}><Newspaper size={26} color={C.white} /></View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={2} style={{ color: C.white, fontSize: 18, fontWeight: '800' }}>{b(r.nameEn, r.nameHi)}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 12.5, marginTop: 2 }}>{t('ca.read', { done: num(r.completedCount), total: num(r.topics.length + r.months.length) })}</Text>
              </View>
            </Row>
            <View style={{ marginTop: 12 }}><ProgressBar value={r.completedCount} max={Math.max(1, r.topics.length + r.months.length)} tone="#FFFFFF" /></View>
            {!premium ? <Text style={{ color: 'rgba(255,255,255,0.88)', fontSize: 12, marginTop: 8 }}>{t('ca.free.hint', { n: num(lib.data!.freeSections) })}</Text> : null}
          </LinearGradient>

          {r.months.length ? (
            <View style={{ marginTop: 18 }}>
              <T v="label" style={{ marginBottom: 8 }}>{t('ca.monthly').toUpperCase()}</T>
              {r.months.map((m) => (
                <Pressable key={m.id} onPress={() => open(m)} accessibilityRole="button" accessibilityLabel={b(m.titleEn, m.titleHi)} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, backgroundColor: C.white, borderRadius: 18, padding: 13, marginBottom: 8, ...shadow.card })}>
                  <Row>
                    <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: m.completed ? C.mint : C.primarySoft }}>
                      {m.completed ? <Check size={17} color={C.white} /> : <Newspaper size={16} color={C.primaryDark} />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <T v="h3" numberOfLines={2} style={{ fontSize: 14.5 }}>{b(m.titleEn, m.titleHi)}</T>
                      <T v="small">{t('ca.sections', { n: num(m.sectionCount) })}</T>
                    </View>
                    {m.access === 'paid' && !premium ? <Lock size={14} color={C.faint} /> : null}
                    <ChevronRight size={18} color={C.faint} />
                  </Row>
                </Pressable>
              ))}
            </View>
          ) : null}

          {r.topics.length ? (
            <View style={{ marginTop: 18 }}>
              <T v="label" style={{ marginBottom: 8 }}>{t('ca.topicwise').toUpperCase()}</T>
              {r.topics.map((n) => (
                <Pressable key={n.id} onPress={() => open(n)} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, backgroundColor: C.white, borderRadius: 18, padding: 13, marginBottom: 8, ...shadow.card })}>
                  <Row>
                    <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: n.completed ? C.mint : C.primarySoft }}>
                      {n.completed ? <Check size={17} color={C.white} /> : <Newspaper size={16} color={C.primaryDark} />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <T v="h3" numberOfLines={2} style={{ fontSize: 14.5 }}>{b(n.titleEn, n.titleHi)}</T>
                      <T v="small">{t('ca.sections', { n: num(n.sectionCount) })}</T>
                    </View>
                    {n.access === 'paid' && !premium ? <Lock size={14} color={C.faint} /> : null}
                    <ChevronRight size={18} color={C.faint} />
                  </Row>
                </Pressable>
              ))}
            </View>
          ) : null}
        </Reveal>
      )}

    </Screen>
  );
}
