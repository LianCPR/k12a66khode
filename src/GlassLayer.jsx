import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { buildMaps } from './glassmap';

const chromium =
  typeof navigator !== 'undefined' && /Chrome|Edg/.test(navigator.userAgent);

const M = (row) => row.join(' ');
const R = M([1,0,0,0,0, 0,0,0,0,0, 0,0,0,0,0, 0,0,0,1,0]);
const G = M([0,0,0,0,0, 0,1,0,0,0, 0,0,0,0,0, 0,0,0,1,0]);
const B = M([0,0,0,0,0, 0,0,0,0,0, 0,0,1,0,0, 0,0,0,1,0]);

export default function GlassLayer({
  radius = 999, bezel = 20, thickness = 36, blur = 1.2,
  tint = 0.06, tintRGB = '255,255,255', specular = 1,
  saturate = 1.5, aberration = 0.04, style,
}) {
  const ref = useRef(null);
  const id = useId().replace(/:/g, '');
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const ro = new ResizeObserver(([e]) =>
      setSize({
        w: Math.round(e.contentRect.width),
        h: Math.round(e.contentRect.height),
      })
    );
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  const maps = useMemo(
    () =>
      chromium && size.w > 4 && size.h > 4
        ? buildMaps(size.w, size.h, radius, bezel, thickness)
        : null,
    [size.w, size.h, radius, bezel, thickness]
  );

  const bf = maps
    ? `url(#${id}) saturate(${saturate})`
    : `blur(${10 + blur * 3}px) saturate(${saturate})`;
  const s = maps ? maps.max * 2 : 0;

  return (
    <motion.div
      ref={ref}
      className={maps ? 'glass' : 'glass fallback'}
      style={{
        borderRadius: radius, backdropFilter: bf, WebkitBackdropFilter: bf,
        background: `rgba(${tintRGB},${tint})`, ...style,
      }}
    >
      {maps && (
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
          <filter
            id={id} filterUnits="userSpaceOnUse"
            x="0" y="0" width={size.w} height={size.h}
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="b" />
            <feImage
              href={maps.disp} x="0" y="0" width={size.w} height={size.h}
              preserveAspectRatio="none" result="map"
            />
            {/* 3 kenh mau lech nhau mot chut = tan sac */}
            <feDisplacementMap in="b" in2="map" scale={s * (1 + aberration)}
              xChannelSelector="R" yChannelSelector="G" result="dr" />
            <feColorMatrix in="dr" type="matrix" values={R} result="r" />
            <feDisplacementMap in="b" in2="map" scale={s}
              xChannelSelector="R" yChannelSelector="G" result="dg" />
            <feColorMatrix in="dg" type="matrix" values={G} result="g" />
            <feDisplacementMap in="b" in2="map" scale={s * (1 - aberration)}
              xChannelSelector="R" yChannelSelector="G" result="db" />
            <feColorMatrix in="db" type="matrix" values={B} result="bl" />
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="bl" mode="screen" />
          </filter>
        </svg>
      )}
      <div
        className="glass-spec"
        style={{
          backgroundImage: maps ? `url(${maps.spec})` : 'none',
          opacity: Math.min(specular, 1),
        }}
      />
    </motion.div>
  );
}
