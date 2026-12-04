import { useEffect, useRef, useState } from 'react';
import {
  motion, useMotionValue, useVelocity, useTransform, useSpring, animate,
} from 'framer-motion';
import { Home, Radio, Library, Search } from 'lucide-react';
import GlassLayer from './GlassLayer';
import './tabbar.css';

export const tabs = [
  { label: 'Home', icon: Home, cls: 'home' },
  { label: 'Radio', icon: Radio, cls: 'radio' },
  { label: 'Library', icon: Library, cls: 'library' },
  { label: 'Search', icon: Search, cls: 'search' },
];

const TW = 80, TH = 62, PAD = 6, PW = 86, N = tabs.length;
const BW = TW * N + PAD * 2, BH = TH + PAD * 2, MAXX = TW * (N - 1);
const OFF = PAD - (PW - TW) / 2; // le trai cua vien chon trong bar
// Lo xo vat ly: do cung (stiffness), do nhot (damping), khoi luong (mass)
const snap = { type: 'spring', stiffness: 620, damping: 28, mass: 0.9, restDelta: 0.4 };
const pop = { type: 'spring', stiffness: 540, damping: 29, mass: 0.8, restDelta: 0.01 };
const settle = { type: 'spring', stiffness: 380, damping: 24, mass: 0.85, restDelta: 0.01 };
const clampIdx = (n) => Math.max(0, Math.min(N - 1, n));
// Cao su kieu iOS: cang keo thi luc can cang lon, khong bao gio keo tuan tuyn
const RUBBER_C = 0.55, RUBBER_DIM = 200;
const rubber = (v) => {
  if (v >= 0 && v <= MAXX) return v;
  const over = v < 0 ? -v : v - MAXX;
  const pull = (1 - 1 / ((over * RUBBER_C) / RUBBER_DIM + 1)) * RUBBER_DIM;
  return v < 0 ? -pull : MAXX + pull;
};

function Items({ hiddenIdx = -1 }) {
  return tabs.map(({ label, icon: Icon, cls }, i) => (
    <div className={`tab${i === hiddenIdx ? ' hidden' : ''}`} key={label}>
      <Icon className={cls} size={26} strokeWidth={2.2} />
      <span>{label}</span>
    </div>
  ));
}

export default function TabBar({ active, onChange, t }) {
  const barRef = useRef(null);
  const drag = useRef({ on: false, off: 0 });
  const xAnim = useRef(null);
  const [visual, setVisual] = useState(active);

  const x = useMotionValue(active * TW);
  const lens = useMotionValue(0);
  const glow = useMotionValue(0);

  const vx = useVelocity(x);
  const stretch = useSpring(
    useTransform(vx, [-1800, 0, 1800], [1.22, 1, 1.22]),
    { stiffness: 500, damping: 28 }
  );
  const squash = useSpring(
    useTransform(vx, [-1800, 0, 1800], [0.92, 1, 0.92]),
    { stiffness: 500, damping: 28 }
  );
  // Do rong toi da cua vien chon theo vi tri: luon chua lai dung le PAD
  // (6px) o hai dau bar, con o giua thi duoc phinh toi 1.22.
  const maxScale = useTransform(x, (v) => {
    const center = OFF + v + PW / 2;
    const half = Math.min(center - PAD, BW - PAD - center);
    return Math.min(1.22, Math.max(0.5, (2 * half) / PW));
  });
  // O tab dau/cuoi vien chon thu lai vua du 6px le, tab giua giu nguyen 86px
  const growX = useTransform([lens, maxScale], ([l, m]) => {
    const rest = Math.min(1, m);
    return rest + (m - rest) * l;
  });
  const growY = useTransform(lens, [0, 1], [1, 1.12]);
  const scaleX = useTransform([growX, stretch, maxScale],
    ([g, s, m]) => Math.min(g * s, m));
  const scaleY = useTransform([growY, squash], ([g, s]) => g * s);
  const invX = useTransform(scaleX, (v) => 1 / v);
  const invY = useTransform(scaleY, (v) => 1 / v);
  const accX = useTransform(x, (v) => PAD - OFF - v);
  const barScale = useTransform(lens, [0, 1], [1, 1.04]);
  const fillOpacity = useTransform(lens, [0, 1], [1, 0]);

  useEffect(() => {
    if (!drag.current.on) {
      xAnim.current = animate(x, active * TW, snap);
      setVisual(active);
    }
  }, [active]);

  const local = (e) => {
    const r = barRef.current.getBoundingClientRect();
    return { px: e.clientX - r.left - PAD, py: e.clientY - r.top };
  };
  const setGlow = (e) => {
    const { px, py } = local(e);
    barRef.current.style.setProperty('--px', `${px + PAD}px`);
    barRef.current.style.setProperty('--py', `${py}px`);
  };

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { px } = local(e);
    const onPill = Math.abs(px - (x.get() + TW / 2)) < PW / 2;
    // Tab nguoi dung bam truc tiep (chi dung khi khong keo)
    const target = onPill ? null : clampIdx(Math.floor(px / TW));
    drag.current = {
      on: true,
      off: onPill ? px - (x.get() + TW / 2) : 0,
      start: px, moved: false, target,
    };
    setGlow(e);
    animate(lens, 1, pop);
    animate(glow, 1, { duration: 0.2 });
    if (target !== null) {
      xAnim.current?.stop();
      xAnim.current = animate(x, target * TW, snap);
      setVisual(target);
    }
  };

  const move = (e) => {
    if (!drag.current.on) return;
    const { px } = local(e);
    setGlow(e);
    // Bo qua rung tay nho de bam tab khong bi bien thanh keo
    if (!drag.current.moved) {
      if (Math.abs(px - drag.current.start) < 5) return;
      drag.current.moved = true;
    }
    xAnim.current?.stop();
    x.set(rubber(px - drag.current.off - TW / 2));
    const idx = clampIdx(Math.round(x.get() / TW));
    if (idx !== visual) { setVisual(idx); navigator.vibrate?.(6); }
  };

  const up = () => {
    if (!drag.current.on) return;
    drag.current.on = false;
    const { moved, target } = drag.current;
    const v = vx.get();
    // Bam (khong keo) thi dung dung tab da chon, khong lay vi tri vien dang bay
    const idx = moved
      ? clampIdx(Math.round((x.get() + v * 0.12) / TW))
      : target ?? clampIdx(Math.round(x.get() / TW));
    // Nem theo quan tinh: van toc cua tay duoc truyen vao lo xo nen vien
    // truot them roi moi bun lai, giong vat that bi day
    xAnim.current = animate(x, idx * TW, { ...snap, velocity: v * 0.45 });
    animate(lens, 0, settle);
    animate(glow, 0, { duration: 0.4 });
    setVisual(idx);
    if (idx !== active) onChange(idx);
  };

  return (
    <motion.div
      ref={barRef}
      className="tb"
      style={{ width: BW, height: BH, scale: barScale }}
      onPointerDown={down} onPointerMove={move}
      onPointerUp={up} onPointerCancel={up}
      role="tablist"
    >
      <GlassLayer
        radius={BH / 2} bezel={24} thickness={56}
        blur={1.2 + t * 3} tint={0.05 + t * 0.2}
        saturate={1.8} aberration={0.04}
      />
      <motion.div className="glow" style={{ opacity: glow }} />

      {/* Lop icon trang (an tab dang duoc vien chon phu len) */}
      <div className="tabs"><Items hiddenIdx={visual} /></div>

      {/* Khung cat: giu vien chon luon nam trong tab bar nhu iOS */}
      <div className="pill-frame">
        {/* Vien chon: nen xam khi nghi, thau kinh khi giu */}
        <motion.div className="pill-wrap" style={{ x, scaleX, scaleY }}>
          <motion.div className="pill-fill" style={{ opacity: fillOpacity }} />

          {/* Lop mau accent, chi hien trong vien, giu nguyen kich thuoc icon */}
          <div className="pill-clip">
            <motion.div className="counter" style={{ scaleX: invX, scaleY: invY }}>
              <motion.div className="tabs acc" style={{ x: accX }}>
                <Items />
              </motion.div>
            </motion.div>
          </div>

          <GlassLayer
            radius={TH / 2} bezel={26} thickness={62} blur={0.4}
            tint={0.03} specular={1} saturate={1.35} aberration={0.09}
            style={{ opacity: lens }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}
