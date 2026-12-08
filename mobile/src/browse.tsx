import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { C, shadow } from '@/theme';
import { Badge, ProgressBar, Row } from '@/ui';

/** A big, tappable choice card with a gradient glyph, a title, a line of detail, and optional progress and badges. */
export function ChoiceCard({ icon: Icon, colors, title, sub, badges = [], done, total, href }: { icon: LucideIcon; colors: [string, string]; title: string; sub?: string; badges?: Array<{ text: string; tone?: 'indigo' | 'mint' | 'pink' | 'gold' | 'gray' | 'red' }>; done?: number; total?: number; href: string }) {
  return (
    <Pressable onPress={() => router.push(href as never)} accessibilityRole="button" accessibilityLabel={title} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <View style={{ backgroundColor: C.white, borderRadius: 26, padding: 16, ...shadow.card }}>
        <Row>
          <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 56, height: 56, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={28} color={C.white} strokeWidth={2.2} />
          </LinearGradient>
          <View style={{ flex: 1, gap: 3 }}>
            <Text numberOfLines={2} style={{ fontSize: 16.5, fontWeight: '800', color: C.ink }}>{title}</Text>
            {sub ? <Text numberOfLines={2} style={{ fontSize: 12.5, color: C.muted }}>{sub}</Text> : null}
          </View>
          <ChevronRight size={20} color={C.faint} />
        </Row>
        {badges.length ? (
          <Row gap={6} style={{ marginTop: 10, flexWrap: 'wrap' }}>
            {badges.map((b) => <Badge key={b.text} text={b.text} tone={b.tone ?? 'indigo'} />)}
          </Row>
        ) : null}
        {total ? (
          <View style={{ marginTop: 10 }}>
            <ProgressBar value={done ?? 0} max={total} tone={colors[1]} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
