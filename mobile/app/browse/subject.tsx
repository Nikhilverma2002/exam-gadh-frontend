import { useQuery } from '@tanstack/react-query';
import { Calculator, Globe2, Landmark, Languages, Puzzle, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import type { SyllabusArea } from '@eg/api';
import { Reveal } from '@/anim';
import { ChoiceCard } from '@/browse';
import { useAuth } from '@/lib/auth';
import { useI18n, type MessageKey } from '@/lib/i18n';
import { ErrorBox, Screen, ScreenHeader, Skeleton } from '@/ui';

export const AREA_STYLE: Record<SyllabusArea, { icon: LucideIcon; colors: [string, string] }> = {
  indian_gs: { icon: Globe2, colors: ['#FFB184', '#EE6A2F'] },
  cg_gs: { icon: Landmark, colors: ['#B49BFF', '#7B4EE0'] },
  maths: { icon: Calculator, colors: ['#5EEAD4', '#0B9D89'] },
  reasoning: { icon: Puzzle, colors: ['#FF9DB0', '#E5486C'] },
  language: { icon: Languages, colors: ['#8A76FF', '#4A2FD1'] },
};
export const areaKey = (a: string) => `th.area.${a}` as MessageKey;

/** Subject-wise tests: Indian GS, CG GS, Mathematics, Reasoning, Language. */
export default function SubjectWise() {
  const { t, num } = useI18n();
  const { api } = useAuth();
  const q = useQuery({ queryKey: ['tests-hub'], queryFn: () => api.testsHub() });
  return (
    <Screen header={<ScreenHeader title={t('th.subject')} subtitle={t('th.subject.sub')} />}>
      {q.isLoading ? <Skeleton h={110} /> : q.isError || !q.data ? <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => void q.refetch()} /> : (
        <Reveal>
          <View style={{ gap: 12 }}>
            {q.data.subject.map((a) => {
              const total = a.subjectTests + a.topicSets;
              const s = AREA_STYLE[a.area];
              return (
                <ChoiceCard
                  key={a.area}
                  icon={s.icon}
                  colors={s.colors}
                  title={t(areaKey(a.area))}
                  sub={total ? `${t('th.subjectTests', { n: num(a.subjectTests) })} · ${t('th.topicSetsCount', { n: num(a.topicSets) })}` : t('th.empty')}
                  badges={a.free ? [{ text: t('th.free', { n: num(a.free) }), tone: 'mint' }] : []}
                  done={a.attempted}
                  total={total}
                  href={`/browse/area/${a.area}`}
                />
              );
            })}
          </View>
        </Reveal>
      )}
    </Screen>
  );
}
