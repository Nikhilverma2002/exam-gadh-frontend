import { Maximize2, Minus, Plus, X } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Image, Modal, PanResponder, Pressable, StatusBar, Text, View, useWindowDimensions, type GestureResponderEvent } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { C } from '@/theme';

const MAX = 6;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
type Touches = GestureResponderEvent['nativeEvent']['touches'];
const dist = (t: Touches) => Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);

/** Full-screen picture viewer: pinch to zoom, drag to move, double-tap to zoom in or out, and +/- buttons. */
export function ImageViewer({ uri, label, onClose }: { uri: string; label?: string; onClose: () => void }) {
  const { t } = useI18n();
  const { width, height } = useWindowDimensions();
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const live = useRef({ scale: 1, x: 0, y: 0 });
  const start = useRef({ dist: 0, scale: 1, x: 0, y: 0, lastTap: 0 });
  const apply = (scale: number, x: number, y: number) => {
    const s = clamp(scale, 1, MAX);
    const lim = { x: ((s - 1) * width) / 2, y: ((s - 1) * height) / 2 };
    live.current = { scale: s, x: s === 1 ? 0 : clamp(x, -lim.x, lim.x), y: s === 1 ? 0 : clamp(y, -lim.y, lim.y) };
    setView(live.current);
  };
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        const now = Date.now();
        if (e.nativeEvent.touches.length === 1 && now - start.current.lastTap < 280) apply(live.current.scale > 1.2 ? 1 : 2.5, 0, 0);
        start.current = { ...start.current, dist: 0, scale: live.current.scale, x: live.current.x, y: live.current.y, lastTap: now };
      },
      onPanResponderMove: (e, g) => {
        const touches = e.nativeEvent.touches;
        if (touches.length >= 2) {
          const d = dist(touches);
          if (!start.current.dist) start.current = { ...start.current, dist: d, scale: live.current.scale, x: live.current.x, y: live.current.y };
          apply((start.current.scale * d) / start.current.dist, live.current.x, live.current.y);
        } else if (start.current.dist === 0) {
          apply(live.current.scale, start.current.x + g.dx, start.current.y + g.dy);
        }
      },
      onPanResponderRelease: () => { start.current = { ...start.current, dist: 0 }; },
      onPanResponderTerminate: () => { start.current = { ...start.current, dist: 0 }; },
    }),
  ).current;
  const btn = { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <StatusBar hidden />
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <View {...pan.panHandlers} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Image source={{ uri }} accessibilityLabel={label} resizeMode="contain" style={{ width, height, transform: [{ translateX: view.x }, { translateY: view.y }, { scale: view.scale }] }} />
        </View>
        <View pointerEvents="box-none" style={{ position: 'absolute', top: 36, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12.5 }}>{view.scale > 1 ? `${Math.round(view.scale * 100)}%` : t('zoom.hint')}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t('zoom.close')} style={btn}><X size={22} color="#fff" /></Pressable>
        </View>
        <View style={{ position: 'absolute', bottom: 36, alignSelf: 'center', flexDirection: 'row', gap: 14 }}>
          <Pressable onPress={() => apply(live.current.scale / 1.6, live.current.x, live.current.y)} accessibilityRole="button" accessibilityLabel={t('zoom.out')} style={btn}><Minus size={22} color="#fff" /></Pressable>
          <Pressable onPress={() => apply(1, 0, 0)} accessibilityRole="button" accessibilityLabel={t('zoom.reset')} style={btn}><Maximize2 size={20} color="#fff" /></Pressable>
          <Pressable onPress={() => apply(live.current.scale * 1.6, live.current.x, live.current.y)} accessibilityRole="button" accessibilityLabel={t('zoom.in')} style={btn}><Plus size={22} color="#fff" /></Pressable>
        </View>
      </View>
    </Modal>
  );
}

/** A picture in the page that opens the viewer when tapped. */
export function ZoomableImage({ uri, label, aspectRatio }: { uri: string; label?: string; aspectRatio: number }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="imagebutton" accessibilityLabel={label || t('zoom.open')} style={{ marginVertical: 8 }}>
        <Image source={{ uri }} resizeMode="contain" style={{ width: '100%', aspectRatio, borderRadius: 12, backgroundColor: C.white }} />
        <View style={{ position: 'absolute', right: 8, bottom: 8, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(15,23,42,0.72)', borderRadius: 14, paddingHorizontal: 9, paddingVertical: 5 }}>
          <Maximize2 size={12} color="#fff" /><Text style={{ color: '#fff', fontSize: 11.5, fontWeight: '700' }}>{t('zoom.open')}</Text>
        </View>
      </Pressable>
      {open ? <ImageViewer uri={uri} label={label} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
