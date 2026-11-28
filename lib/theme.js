export const DEFAULTS = { mode: 'dark', accent: '#F0476E', font: 'space', size: 1 }
export const ACCENTS = [
  ['Rose', '#F0476E'], ['Violet', '#8B6CFF'], ['Cyan', '#22C8E8'], ['Mint', '#22C3A6'],
  ['Amber', '#FFB020'], ['Blue', '#4C7DFF'], ['Coral', '#FF6A4D'], ['Lime', '#9BDB2F'],
]
export const FONTS = {
  space: { name: 'Space Grotesk', stack: "'Space Grotesk',system-ui,sans-serif" },
  inter: { name: 'Inter Tight', stack: "'Inter Tight',system-ui,sans-serif" },
  mono: { name: 'JetBrains Mono', stack: "'JetBrains Mono',ui-monospace,monospace" },
  nunito: { name: 'Nunito', stack: "'Nunito',system-ui,sans-serif" },
  lora: { name: 'Lora', stack: "'Lora',Georgia,serif" },
  system: { name: 'Sistem', stack: "system-ui,-apple-system,'Segoe UI',sans-serif" },
}
export const SIZES = [['Kecil', 13], ['Normal', 15], ['Besar', 17], ['Ekstra', 19]]
export const FONT_URL = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter+Tight:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&family=Nunito:wght@400;600;700&family=Lora:wght@400;500;600&display=swap'

export const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }

export function readTheme() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem('sb_theme') || '{}') } } catch { return DEFAULTS }
}
export function applyTheme(s) {
  const r = document.documentElement
  const mode = s.mode === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : s.mode
  const [R, G, B] = hexRgb(s.accent)
  r.dataset.theme = mode
  r.style.setProperty('--accent', s.accent)
  r.style.setProperty('--accent-rgb', `${R},${G},${B}`)
  r.style.setProperty('--on-accent', (0.299 * R + 0.587 * G + 0.114 * B) > 165 ? '#14141C' : '#fff')
  r.style.setProperty('--font', (FONTS[s.font] || FONTS.space).stack)
  r.style.setProperty('--fs', (SIZES[s.size] || SIZES[1])[1] + 'px')
}
export function saveTheme(s) { try { localStorage.setItem('sb_theme', JSON.stringify(s)) } catch {} }

// dijalankan sebelum paint supaya tidak berkedip
export const INIT_SCRIPT = `(function(){try{var D=${JSON.stringify(DEFAULTS)},F=${JSON.stringify(Object.fromEntries(Object.entries(FONTS).map(([k, v]) => [k, v.stack])))},Z=${JSON.stringify(SIZES.map((s) => s[1]))};
var s=Object.assign({},D,JSON.parse(localStorage.getItem('sb_theme')||'{}'));var r=document.documentElement;
var m=s.mode==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):s.mode;
var n=parseInt(s.accent.slice(1),16),R=n>>16&255,G=n>>8&255,B=n&255;
r.dataset.theme=m;r.style.setProperty('--accent',s.accent);r.style.setProperty('--accent-rgb',R+','+G+','+B);
r.style.setProperty('--on-accent',(.299*R+.587*G+.114*B)>165?'#14141C':'#fff');
r.style.setProperty('--font',F[s.font]||F.space);r.style.setProperty('--fs',(Z[s.size]||Z[1])+'px')}catch(e){document.documentElement.dataset.theme='dark'}})()`
