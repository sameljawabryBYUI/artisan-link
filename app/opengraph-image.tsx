import { ImageResponse } from 'next/og';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';

/*
 * Shared link preview (Open Graph) image for every page (issue #31).
 * Generated at build time. Colors are the design tokens from app/globals.css,
 * written as hex because ImageResponse can't read CSS variables.
 */
export const alt = `${SITE_NAME}: ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const colors = {
  ink: '#1b2433',
  indigo: '#24427a',
  cotton: '#f6f6f3',
  saffron: '#e3a62f',
  inkMuted: '#b4bccb',
};

// Warp threads dyed from light to deep indigo, as in the home page swatch.
const warp = [
  '#e8edf6',
  '#c9d4e8',
  '#9db0d3',
  '#728dbb',
  '#4d6a9e',
  '#36558b',
  '#24427a',
  '#1a3360',
];

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        background: colors.ink,
        color: colors.cotton,
      }}
    >
      {/* Left: brand and tagline */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 28,
          padding: '0 72px',
          width: 720,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              display: 'flex',
              width: 72,
              height: 72,
              borderRadius: 16,
              background: colors.indigo,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ display: 'flex', width: 44, height: 8, background: colors.saffron }} />
          </div>
          <div style={{ display: 'flex', fontSize: 56, fontWeight: 700 }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 64, fontWeight: 700, lineHeight: 1.08 }}>
          Handmade, from everywhere.
        </div>
        <div style={{ display: 'flex', fontSize: 32, color: colors.inkMuted, lineHeight: 1.35 }}>
          Discover crafts from local artisans and contact the makers directly.
        </div>
      </div>

      {/* Right: woven swatch */}
      <div style={{ display: 'flex', flex: 1, position: 'relative', background: colors.cotton }}>
        {warp.map((color, i) => (
          <div
            key={color}
            style={{
              position: 'absolute',
              left: i * 60 + 8,
              top: 0,
              width: 44,
              height: 630,
              background: color,
            }}
          />
        ))}
        {[120, 315, 510].map((top, row) =>
          warp.map((_, i) =>
            (i + row) % 2 === 0 ? (
              <div
                key={`${top}-${i}`}
                style={{
                  position: 'absolute',
                  left: i * 60,
                  top,
                  width: 60,
                  height: 14,
                  background: colors.saffron,
                }}
              />
            ) : null
          )
        )}
      </div>
    </div>,
    size
  );
}
