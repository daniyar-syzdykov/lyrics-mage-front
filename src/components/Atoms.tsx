
export const Logo = ({ small, onClick }: { small?: boolean; onClick?: () => void }) => (
  <div onClick={onClick} className="flex items-center select-none" style={{ gap: small ? 7 : 10, cursor: onClick ? 'pointer' : 'default' }}>
    <svg width={small ? 20 : 26} height={small ? 20 : 26} viewBox="0 0 26 26" fill="none">
      <path d="M13 2 L15.2 9.8 L23 9.8 L16.9 14.4 L19.1 22 L13 17.4 L6.9 22 L9.1 14.4 L3 9.8 L10.8 9.8 Z"
        fill="oklch(48% 0.24 295 / 0.12)" stroke="oklch(48% 0.24 295)" strokeWidth="1.4" strokeLinejoin="round"/>
      <circle cx="13" cy="13" r="2.2" fill="oklch(48% 0.24 295)"/>
    </svg>
    <span style={{ fontFamily: 'var(--font-brand)', fontSize: small ? 19 : 24, fontWeight: 500, letterSpacing: '-0.01em', color: 'var(--text)', lineHeight: 1, whiteSpace: 'nowrap' }}>
      Lyrics Mage
    </span>
  </div>
);

export const MatchRing = ({ score, size = 38 }: { score: number; size?: number }) => {
  const color = score >= 90 ? 'oklch(48% 0.24 295)' : score >= 80 ? 'oklch(52% 0.20 260)' : 'oklch(55% 0.16 230)';
  const inner = size * 0.68;
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: `conic-gradient(${color} ${score}%, var(--border-subtle) 0%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <div style={{ width: inner, height: inner, borderRadius: '50%', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: size * 0.24, fontWeight: 600, color, lineHeight: 1 }}>{Math.round(score)}</span>
      </div>
    </div>
  );
};

export const AlbumPlaceholder = ({ hue, size = 52, radius = 8 }: { hue: number; size?: number; radius?: number }) => {
  const c = `oklch(54% 0.20 ${hue})`;
  const cs = `oklch(80% 0.12 ${hue})`;
  return (
    <div style={{ width: size, height: size, borderRadius: radius, background: `linear-gradient(145deg, ${cs}44, ${c}33)`, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${c}22`, overflow: 'hidden' }}>
      <svg width={size * 0.46} height={size * 0.46} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9.5" stroke={c} strokeWidth="1.3" strokeOpacity="0.45"/>
        <circle cx="12" cy="12" r="4.5" stroke={c} strokeWidth="1.3" strokeOpacity="0.6"/>
        <circle cx="12" cy="12" r="1.8" fill={c} fillOpacity="0.85"/>
      </svg>
    </div>
  );
};

export const MoodPill = ({ label, hue, selected, onClick, small }: { label: string; hue: number; selected?: boolean; onClick?: () => void; small?: boolean }) => {
  const c = `oklch(54% 0.20 ${hue})`;
  const s = `oklch(95% 0.06 ${hue})`;
  return (
    <button className="chip-btn" onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: small ? 5 : 7,
      padding: small ? '4px 10px' : '8px 15px',
      border: `1.5px solid ${selected ? c : 'var(--border)'}`,
      borderRadius: 100,
      background: selected ? s : 'var(--surface)',
      color: selected ? c : 'var(--text-2)',
      fontSize: small ? 12 : 14, fontWeight: selected ? 500 : 400,
      cursor: 'pointer',
    }}>
      <div style={{ width: small ? 5 : 7, height: small ? 5 : 7, borderRadius: '50%', background: c, opacity: selected ? 1 : 0.45, flexShrink: 0 }} />
      {label}
    </button>
  );
};

export const BackBtn = ({ onClick, label = 'Back' }: { onClick: () => void; label?: string }) => (
  <button className="back-btn" onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-2)', fontSize: 14, padding: '6px 0', flexShrink: 0 }}>
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
    {label}
  </button>
);
