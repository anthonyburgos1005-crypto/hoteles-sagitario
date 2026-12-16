const dos = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const leer = (t) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(t ?? '')) return null; const [a, m, d] = t.split('-').map(Number); return new Date(a, m - 1, d, 12); };
export const hoy = () => iso(new Date());
export const sumar = (t, n) => { const d = leer(t); if (!d) return ''; d.setDate(d.getDate() + n); return iso(d); };
export const noches = (a, b) => { const x = leer(a), y = leer(b); return x && y ? Math.round((y - x) / 864e5) : 0; };
export const bonita = (t) => { const d = leer(t); return d ? new Intl.DateTimeFormat('es-PE', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }).format(d) : ''; };
export const nNoches = (n) => `${n} ${n === 1 ? 'noche' : 'noches'}`;
