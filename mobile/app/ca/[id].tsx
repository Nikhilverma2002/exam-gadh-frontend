import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { ArrowRight, ExternalLink, Lightbulb } from 'lucide-react-native';
import * as WebBrowser from 'expo-web-browser';
import { Fragment } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { dayLabel, parseSummary, tagLabel } from '@/ca-utils';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { RichText } from '@/rich';
import { C, shadow } from '@/theme';
import { Button, Card, ErrorBox, Row, Screen, ScreenHeader, Skeleton, T } from '@/ui';

/** One news item: headline, subject tags, key points, a one-line recap, the exam angle and the source. */
export default function CaDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, b, lang } = useI18n();
  const { api } = useAuth();
  const q = useQuery({ queryKey: ['ca-item', id], queryFn: () => api.caItem(id) });
  const c = q.data;
  const { points, recap } = parseSummary(c ? b(c.summaryEn, c.summaryHi) : '');
  const accent = c?.category === 'CG' ? '#EE6A2F' : '#4A2FD1';
  return (
    <Screen header={<ScreenHeader title={t('app.learn.ca')} subtitle={c ? `${dayLabel(c.date, lang)} ${c.date.slice(0, 4)}` : undefined} />}>
      {q.isLoading ? <Skeleton h={260} /> : q.isError || !c ? <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => void q.refetch()} /> : (
        <>
          <Row gap={6} style={{ flexWrap: 'wrap', marginBottom: 10 }}>
            <View style={{ backgroundColor: accent, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}><Text style={{ color: '#fff', fontSize: 11.5, fontWeight: '800' }}>{c.category === 'CG' ? t('app.ca.cg') : t('app.ca.nat')}</Text></View>
            {c.tags.map((tag) => <View key={tag} style={{ backgroundColor: C.primarySoft, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}><Text style={{ color: C.primaryDark, fontSize: 11.5, fontWeight: '700' }}>{tagLabel(tag, lang)}</Text></View>)}
          </Row>
          <T v="h1" style={{ fontSize: 22, lineHeight: 30, marginBottom: 14 }}>{b(c.titleEn, c.titleHi)}</T>
          {c.locked ? <T v="body">{t('app.notes.locked')}</T> : (
            <>
              <Card style={{ marginBottom: 14 }}>
                <T v="label" style={{ marginBottom: 8 }}>{t('ca.points').toUpperCase()}</T>
                {points.map((p, i) => (
                  <Row key={i} style={{ alignItems: 'flex-start', marginBottom: 8 }} gap={10}>
                    <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: accent, marginTop: 10 }} />
                    <View style={{ flex: 1 }}><RichText text={p} style={{ fontSize: 16, lineHeight: 25, color: C.ink2 }} /></View>
                  </Row>
                ))}
              </Card>
              {recap.length ? (
                <View style={{ marginBottom: 14 }}>
                  <T v="label" style={{ marginBottom: 8 }}>{t('ca.mindmap').toUpperCase()}</T>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', gap: 6, paddingVertical: 2 }}>
                    {recap.map((x, i) => (
                      <Fragment key={i}>
                        {i > 0 ? <ArrowRight size={16} color={C.faint} /> : null}
                        <View style={{ backgroundColor: C.white, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9, maxWidth: 220, ...shadow.card }}><Text style={{ fontSize: 13.5, fontWeight: '700', color: C.ink }}>{x}</Text></View>
                      </Fragment>
                    ))}
                  </ScrollView>
                </View>
              ) : null}
              {b(c.angleEn, c.angleHi) ? (
                <Card style={{ backgroundColor: '#FFF7E0', marginBottom: 14, shadowOpacity: 0 }}>
                  <Row gap={6} style={{ marginBottom: 4 }}><Lightbulb size={16} color="#B7791F" /><T v="label">{t('app.ca.angle').toUpperCase()}</T></Row>
                  <RichText text={b(c.angleEn, c.angleHi)} style={{ fontSize: 15, lineHeight: 24, color: C.ink2 }} />
                </Card>
              ) : null}
              {c.sourceUrl ? <Button title={t('app.ca.source')} variant="soft" icon={ExternalLink} onPress={() => void WebBrowser.openBrowserAsync(c.sourceUrl!)} /> : null}
            </>
          )}
        </>
      )}
    </Screen>
  );
}
