import { useQuery } from '@tanstack/react-query';
import { BookOpenCheck, Languages } from 'lucide-react-native';
import { View } from 'react-native';
import { Reveal } from '@/anim';
import { ChoiceCard } from '@/browse';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { ErrorBox, Screen, ScreenHeader, Skeleton } from '@/ui';

/** Full-length tests: the Complete GS Test and the Complete Aptitude & Language Test (100 questions per paper). */
export default function FullLength() {
  const { t, num } = useI18n();
  const { api } = useAuth();
  const q = useQuery({ queryKey: ['tests-hub'], queryFn: () => api.testsHub() });
  const h = q.data;
  const card = (key: 'gs' | 'csat') => {
    const x = h!.full[key];
    return (
      <ChoiceCard
        icon={key === 'gs' ? BookOpenCheck : Languages}
        colors={key === 'gs' ? ['#8A76FF', '#4A2FD1'] : ['#5EEAD4', '#0B9D89']}
        title={t(key === 'gs' ? 'th.full.gs' : 'th.full.csat')}
        sub={t('th.papers', { n: num(x.total) })}
        badges={[...(x.free ? [{ text: t('th.free', { n: num(x.free) }), tone: 'mint' as const }] : []), { text: t('th.done', { done: num(x.attempted), total: num(x.total) }) }]}
        done={x.attempted}
        total={x.total}
        href={`/browse/list?kind=${key === 'gs' ? 'mock' : 'csat'}&order=sort&name=${encodeURIComponent(t(key === 'gs' ? 'th.full.gs' : 'th.full.csat'))}`}
      />
    );
  };
  return (
    <Screen header={<ScreenHeader title={t('th.full')} subtitle={t('th.full.sub')} />}>
      {q.isLoading ? <Skeleton h={120} /> : q.isError || !h ? <ErrorBox message={t('app.error')} retryLabel={t('app.retry')} onRetry={() => void q.refetch()} /> : (
        <Reveal><View style={{ gap: 14 }}>{card('gs')}{card('csat')}</View></Reveal>
      )}
    </Screen>
  );
}
