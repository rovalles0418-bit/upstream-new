/** Maps saved profile.theme to CSS variables on :root. */

const PRESET_BASE_HUE = {
  ocean: 172,
  lime: 88,
  violet: 278,
  coral: 18,
  mono: 210,
};

const PRESET_KEYS = new Set(['ocean', 'lime', 'violet', 'coral', 'mono']);

export function applyThemeToDocument(theme) {
  const t = theme && typeof theme === 'object' ? theme : {};
  const preset = PRESET_KEYS.has(t.preset) ? t.preset : 'ocean';
  const baseHue = PRESET_BASE_HUE[preset];
  const hue = Number.isFinite(Number(t.accentHue)) ? Number(t.accentHue) : baseHue;
  const glowRaw = Number.isFinite(Number(t.surfaceGlow)) ? Number(t.surfaceGlow) : 38;
  const glow = Math.min(0.78, Math.max(0.06, (glowRaw / 100) * 0.62));
  const radiusPx = Number.isFinite(Number(t.cardRadius)) ? Number(t.cardRadius) : 18;

  const sat = preset === 'mono' ? '14%' : '58%';
  const light = preset === 'mono' ? '54%' : '52%';

  const root = document.documentElement;
  root.style.setProperty('--up-accent', `hsl(${hue} ${sat} ${light})`);
  root.style.setProperty('--up-accent-soft', `hsla(${hue}, ${preset === 'mono' ? 18 : 58}%, 55%, 0.2)`);
  root.style.setProperty('--up-glow', String(glow));
  root.style.setProperty('--up-radius', `${radiusPx}px`);

  const bg =
    preset === 'violet'
      ? '#070612'
      : preset === 'lime'
        ? '#050e0a'
        : preset === 'coral'
          ? '#0c0608'
          : preset === 'mono'
            ? '#070708'
            : '#050a12';
  const card = preset === 'mono' ? '#101114' : '#0a1320';
  root.style.setProperty('--up-bg', bg);
  root.style.setProperty('--up-card', card);
  root.style.setProperty('--up-elevated', '#0f121d');
  root.style.setProperty('--up-line', 'rgba(255,255,255,0.09)');
  root.style.setProperty('--up-muted', 'rgba(255,255,255,0.52)');
}
