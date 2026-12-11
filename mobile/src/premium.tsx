import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { BookOpenCheck, CalendarCheck, Check, ChevronRight, Crown, FileText, MessageCircleQuestion, NotebookPen, Sparkles } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { useI18n, type MessageKey } from '@/lib/i18n';
import { C, shadow } from '@/theme';
import { Row, T } from '@/ui';

const GOLD = ['#FFE08A', '#F5B83D', '#D98A06'] as const;

/** The student's current paid membership, if any. */
export function usePremium() {
  const { user } = useAuth();
  const now = Date.now();
  const active = (user?.entitlements ?? []).filter((e) => new Date(e.endsAt).getTime() > now).sort((a, b) => b.endsAt.localeCompare(a.endsAt));
  const top = active[0];
  return { premium: !!top, endsAt: top?.endsAt ?? null, planId: top?.planId ?? null, daysLeft: top ? Math.max(0, Math.ceil((new Date(top.endsAt).getTime() - now) / 86_400_000)) : 0 };
}

/** Small gold crown pill, like the "Premium" mark next to a streaming app's name. */
export function PremiumPill({ onPress }: { onPress?: () => void }) {
  const { t } = useI18n();
  return (
    <Pressable onPress={onPress ?? (() => router.push('/plans'))} accessibilityRole="button" accessibilityLabel={t('pm.badge')}>
      <LinearGradient colors={GOLD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99, ...shadow.card }}>
        <Crown size={13} color="#5A3500" fill="#5A3500" />
        <Text style={{ fontSize: 11, fontWeight: '900', color: '#5A3500', letterSpacing: 0.4 }}>{t('pm.badge').toUpperCase()}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const PERKS: Array<[MessageKey, typeof Check]> = [['pm.perk.tests', FileText], ['pm.perk.notes', NotebookPen], ['pm.perk.planner', CalendarCheck], ['pm.perk.doubts', MessageCircleQuestion], ['pm.perk.mistakes', BookOpenCheck]];

/** Profile card: a gold member card for premium students, a tempting upgrade card for everyone else. */
export function MembershipCard() {
  const { t, b, date, num } = useI18n();
  const { api } = useAuth();
  const m = usePremium();
  const plans = useQuery({ queryKey: ['plans'], queryFn: () => api.plans(), staleTime: 10 * 60_000, enabled: m.premium });
  const name = plans.data?.find((p) => p.id === m.planId);
  if (m.premium && m.endsAt) {
    return (
      <Pressable onPress={() => router.push('/plans')} accessibilityRole="button">
        <LinearGradient colors={['#2B1C86', '#4A2FD1', '#7A5BFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 26, padding: 18, overflow: 'hidden', ...shadow.lift }}>
          <View style={{ position: 'absolute', right: -30, top: -40, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,208,100,0.18)' }} />
          <Row style={{ justifyContent: 'space-between' }}>
            <Row gap={10}>
              <LinearGradient colors={GOLD} style={{ width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' }}>
                <Crown size={24} color="#5A3500" fill="#5A3500" />
              </LinearGradient>
              <View>
                <Text style={{ color: '#FFD36B', fontWeight: '900', fontSize: 12, letterSpacing: 1 }}>{t('pm.active').toUpperCase()}</Text>
                <Text style={{ color: C.white, fontWeight: '800', fontSize: 20 }}>{name ? b(name.nameEn, name.nameHi) : t('pm.badge')}</Text>
              </View>
            </Row>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 99, paddingHorizontal: 11, paddingVertical: 5 }}>
              <Text style={{ color: C.white, fontWeight: '800', fontSize: 12 }}>{t('pm.daysLeft', { n: num(m.daysLeft) })}</Text>
            </View>
          </Row>
          <Text style={{ color: 'rgba(255,255,255,0.85)', marginTop: 12, fontSize: 13.5 }}>{t('pm.until', { date: date(m.endsAt) })}</Text>
          <Row gap={6} style={{ flexWrap: 'wrap', marginTop: 12 }}>
            {PERKS.map(([k, Icon]) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5 }}>
                <Icon size={12} color="#FFD36B" />
                <Text style={{ color: C.white, fontSize: 11.5, fontWeight: '700' }}>{t(k)}</Text>
              </View>
            ))}
          </Row>
          <Row style={{ marginTop: 14, justifyContent: 'flex-end' }} gap={4}>
            <Text style={{ color: '#FFD36B', fontWeight: '800' }}>{t('pm.renew')}</Text>
            <ChevronRight size={18} color="#FFD36B" />
          </Row>
        </LinearGradient>
      </Pressable>
    );
  }
  return (
    <Pressable onPress={() => router.push('/plans')} accessibilityRole="button">
      <View style={{ backgroundColor: C.white, borderRadius: 26, padding: 18, borderWidth: 2, borderColor: '#F5D589', ...shadow.card }}>
        <Row gap={12}>
          <LinearGradient colors={GOLD} style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' }}>
            <Crown size={26} color="#5A3500" fill="#5A3500" />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <T v="h3">{t('pm.free')}</T>
            <T v="small">{t('pm.freeSub')}</T>
          </View>
        </Row>
        <Row gap={6} style={{ flexWrap: 'wrap', marginTop: 12 }}>
          {PERKS.map(([k, Icon]) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#FFF6DD', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5 }}>
              <Icon size={12} color="#B45309" />
              <Text style={{ color: '#7A4A00', fontSize: 11.5, fontWeight: '700' }}>{t(k)}</Text>
            </View>
          ))}
        </Row>
        <LinearGradient colors={GOLD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ marginTop: 14, borderRadius: 16, paddingVertical: 13, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          <Sparkles size={18} color="#5A3500" />
          <Text style={{ color: '#5A3500', fontWeight: '900', fontSize: 15 }}>{t('pm.go')}</Text>
        </LinearGradient>
      </View>
    </Pressable>
  );
}

/** A slim banner that sells Premium for one specific limit. */
export function PremiumBanner({ title, sub, cta }: { title: string; sub: string; cta: string }) {
  return (
    <Pressable onPress={() => router.push('/plans')} accessibilityRole="button">
      <LinearGradient colors={['#2B1C86', '#5A3DF0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 22, padding: 16, ...shadow.card }}>
        <Row gap={12}>
          <LinearGradient colors={GOLD} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
            <Crown size={22} color="#5A3500" fill="#5A3500" />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.white, fontWeight: '800', fontSize: 15 }}>{title}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12.5, marginTop: 2 }}>{sub}</Text>
          </View>
        </Row>
        <View style={{ alignSelf: 'flex-start', marginTop: 12, backgroundColor: '#FFD36B', borderRadius: 99, paddingHorizontal: 14, paddingVertical: 7 }}>
          <Text style={{ color: '#5A3500', fontWeight: '900', fontSize: 13 }}>{cta}</Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}
