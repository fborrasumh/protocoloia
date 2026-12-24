/* ══ Lógica pura: sin DOM ni IA. Mismos datos → mismo resultado. Se prueba en Node (tests/nucleo.test.cjs). Los mensajes son plantillas que se traducen al pintar. ══ */
const IDS = SECS.map(s => s.id);
const nuevoEstado = () => ({esEjemplo: false, nombre: '', titulo: '', programa: '', opcion: '', G: {...GUIA_BASE}, secs: Object.fromEntries(IDS.map(i => [i, ''])),
  preg: {alc: 'desc', que: '', con: '', quien: '', donde: '', cuando: '', texto: ''}, obj: {g: '', e: []}, vars: [], anas: [], tareas: [], enl: [], mues: null,
  prac: {items: {}, conf: [], casos: {}, duelos: {}, orden: 0}, comite: [], tut: {}, rev: null, vers: [], uso: [], coment: {}});
const diaDe = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
const semMax = G => Math.round(G.maxMeses * 52 / 12);
const sinT = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const normaliza = s => sinT(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const palabras = s => (String(s || '').match(/[\p{L}\p{N}]+/gu) || []).length;

/* ── estado importado: solo pasan los campos y tipos conocidos ── */
function sanea(o) {
  const b = nuevoEstado(), s = (v, n = 20000) => typeof v === 'string' ? v.slice(0, n) : '', num = (v, a, z, d) => Number.isFinite(+v) && v !== null && v !== '' ? Math.min(z, Math.max(a, +v)) : d;
  const id = (v, p) => new RegExp('^' + p + '[a-z0-9]{1,10}$').test(v) ? v : null, arr = v => Array.isArray(v) ? v : [], ob = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  if (!o || typeof o !== 'object') return b;
  ['nombre', 'titulo', 'programa'].forEach(k => b[k] = s(o[k], 400)); b.opcion = ['inv', 'apl', 'prof'].includes(o.opcion) ? o.opcion : ''; b.esEjemplo = o.esEjemplo === true;
  const g = ob(o.G); b.G = {nombre: s(g.nombre, 200) || GUIA_BASE.nombre, maxPag: num(g.maxPag, 1, 300, 15), maxMeses: num(g.maxMeses, 1, 60, 6), refMin: num(g.refMin, 0, 500, 20), refMax: num(g.refMax, 0, 500, 30), vig: num(g.vig, 1, 100, 5), texto: s(g.texto, 60000)};
  IDS.forEach(i => b.secs[i] = s(ob(o.secs)[i], 60000));
  const p = ob(o.preg); Object.keys(b.preg).forEach(k => b.preg[k] = s(p[k], 1000)); if (!ALC[b.preg.alc]) b.preg.alc = 'desc';
  b.obj = {g: s(ob(o.obj).g, 1000), e: arr(ob(o.obj).e).slice(0, 12).map(x => ({id: id(x?.id, 'o'), x: s(x?.x, 1000)})).filter(x => x.id)};
  b.vars = arr(o.vars).slice(0, 25).map(x => ({id: id(x?.id, 'v'), n: s(x?.n, 200), t: TIPOS[x?.t] ? x.t : 'nom', op: s(x?.op, 600), ins: s(x?.ins, 300)})).filter(x => x.id);
  b.anas = arr(o.anas).slice(0, 15).map(x => ({id: id(x?.id, 'a'), c: TECN[x?.c] ? x.c : 'frec'})).filter(x => x.id);
  b.tareas = arr(o.tareas).slice(0, 25).map(x => ({id: id(x?.id, 't'), n: s(x?.n, 200), i: Math.round(num(x?.i, 1, 400, 1)), d: Math.round(num(x?.d, 1, 400, 1)), pre: id(x?.pre, 't') || ''})).filter(x => x.id);
  b.enl = arr(o.enl).filter(x => /^[ov][a-z0-9]{1,10}>[vat][a-z0-9]{1,10}$/.test(x)).slice(0, 300);
  const m = o.mues; if (m && ['prop', 'media', 'cual', 'censo'].includes(m.modo)) b.mues = {modo: m.modo, N: num(m.N, 0, 1e9, 0), conf: num(m.conf, 90, 99, 95), e: num(m.e, 0, 1e6, 5), p: num(m.p, 0, 100, 50), s: num(m.s, 0, 1e6, 10), per: num(m.per, 0, 80, 0), n: num(m.n, 0, 1e9, 0)};
  const pr = ob(o.prac); for (const [k, v] of Object.entries(ob(pr.items))) if (ITEMS.some(i => i.id === k)) b.prac.items[k] = {c: num(v?.c, 0, 5, 0), px: num(v?.px, 0, 1e6, 0), ok: num(v?.ok, 0, 1e5, 0), n: num(v?.n, 0, 1e5, 0)};
  b.prac.conf = arr(pr.conf).slice(-400).map(x => [num(x?.[0], 1, 3, 1), x?.[1] ? 1 : 0]);
  for (const [k, v] of Object.entries(ob(pr.casos))) if (CASOS.some(c => c.id === k)) b.prac.casos[k] = {ok: num(v?.ok, 0, 20, 0), tot: num(v?.tot, 0, 20, 0), fa: num(v?.fa, 0, 20, 0)};
  for (const [k, v] of Object.entries(ob(pr.duelos))) if (IDS.includes(k)) b.prac.duelos[k] = v ? 1 : 0;
  b.comite = arr(o.comite).slice(-10).map(c => ({f: s(c?.f, 40), r: arr(c?.r).slice(0, 12).map(r => ({k: COMITE[r?.k] ? r.k : 'met', q: s(r?.q, 1000), a: s(r?.a, 6000), seg: num(r?.seg, 0, 1e5, 0), auto: arr(r?.auto).filter(x => CRITERIOS.some(c => c[0] === x)), ia: r?.ia && typeof r.ia === 'object' ? {c: arr(r.ia.c).slice(0, 4).map(x => ({id: s(x?.id, 10), v: ['si', 'parcial', 'no'].includes(x?.v) ? x.v : 'no', x: s(x?.x, 600), cita: s(x?.cita, 600), ok: !!x?.ok})), rep: s(r.ia.rep, 600)} : null}))}));
  for (const i of IDS) { const x = ob(o.tut)[i]; if (x && typeof x === 'object') b.tut[i] = {ac: s(x.ac, 800), cita: s(x.cita, 800), ok: !!x.ok, q: arr(x.q).slice(0, 2).map(y => s(y, 600)), sig: s(x.sig, 600)}; }
  if (o.rev && typeof o.rev === 'object') b.rev = {f: s(o.rev.f, 40), o: arr(o.rev.o).slice(0, 60).map(x => ({sec: IDS.includes(x?.sec) ? x.sec : 'resumen', tipo: ['fortaleza', 'mejora', 'pregunta'].includes(x?.tipo) ? x.tipo : 'mejora', x: s(x?.x, 1500), cita: s(x?.cita, 1000), ok: !!x?.ok, hecho: !!x?.hecho})), nuevos: arr(o.rev.nuevos).slice(0, 20).map(x => s(String(x), 30))};
  b.vers = arr(o.vers).slice(-12).map(v => ({f: s(v?.f, 40), n: s(v?.n, 200), t: Object.fromEntries(IDS.map(i => [i, s(ob(v?.t)[i], 60000)]))}));
  b.uso = arr(o.uso).slice(-300).map(u => ({f: s(u?.f, 40), q: s(u?.q, 60), m: s(u?.m, 100)}));
  for (const i of IDS) b.coment[i] = arr(ob(o.coment)[i]).slice(0, 50).map(c => ({id: s(c?.id, 20), a: s(c?.a, 120), x: s(c?.x, 4000), f: s(c?.f, 40)})).filter(c => c.x);
  const vivos = new Set([...b.obj.e, ...b.vars, ...b.anas, ...b.tareas].map(x => x.id)); b.enl = [...new Set(b.enl)].filter(x => x.split('>').every(k => vivos.has(k)));
  b.tareas.forEach(x => { if (!vivos.has(x.pre) || x.pre === x.id) x.pre = ''; }); b.tareas.forEach(x => { if (hayCiclo(b.tareas, x.id, x.pre)) x.pre = ''; });
  return b;
}

/* ── pregunta y objetivos ── */
const VAGOS = new Set(Object.values(VERBOS).flatMap(v => v.vagos.split(' ')));
function revisaPregunta(S) {
  const q = (S.preg.texto || '').trim(), n = sinT(q), o = [];
  if (!q) return [];
  o.push(['forma', /\?$/.test(q) ? 'ok' : 'av', /\?$/.test(q) ? 'Está escrita como pregunta' : 'Escríbela como pregunta, con signos de interrogación']);
  const cerrada = /^[¿\s]*(es|son|esta|estan|hay|existe|existen|tiene|tienen|puede|pueden|is|are|does|do|has|have|can|ha|sao|esta|existem|tem|pode|podem)\b/.test(n);
  o.push(['abierta', cerrada ? 'av' : 'ok', cerrada ? 'Se puede contestar con sí o no: empieza por cómo, qué, cuánto o por qué' : 'No se contesta con un simple sí o no']);
  const causal = /\b(efecto|impacto|influye|influencia|causa|provoca|effect|impact|influence|cause|efeito|impacto|influencia|provoca)/.test(n);
  if (causal && S.preg.alc !== 'efec') o.push(['causal', 'av', 'Habla de efecto o causa, pero elegiste un alcance que no puede demostrarlo']);
  const falta = ['quien', 'donde', 'cuando'].filter(k => !S.preg[k].trim());
  o.push(['delim', falta.length ? 'av' : 'ok', falta.length ? 'Falta delimitar quién, dónde o cuándo' : 'Dice quién, dónde y cuándo']);
  if (palabras(q) > 45) o.push(['larga', 'av', 'Pasa de 45 palabras: intenta que se pueda decir de una vez']);
  return o;
}
function revisaObjetivo(x) {
  const w = normaliza(x).split(' ').filter(Boolean); if (w[0] === 'to') w.shift(); if (!w.length) return {est: 'nd', k: 'Sin escribir'};
  if (VAGOS.has(w[0])) return {est: 'no', k: '«{0}» no se puede observar: usa un verbo que deje un producto', a: [w[0]]};
  const en = VERBOS.en.ok.toLowerCase().split(' ').includes(w[0]);
  if (!en && !/(ar|er|ir|or)$/.test(w[0])) return {est: 'av', k: 'Empieza con un verbo en infinitivo'};
  if (/\s(y|e|and)\s+(\p{L}+(ar|er|ir))\b/u.test(' ' + normaliza(x)) || new RegExp('\\sand\\s+(' + VERBOS.en.ok.toLowerCase().split(' ').join('|') + ')\\b').test(' ' + normaliza(x))) return {est: 'av', k: 'Parece tener más de una acción: valora separarlo'};
  if (w.length < 4) return {est: 'av', k: 'Falta decir qué y en quién'};
  return {est: 'ok', k: 'Un verbo observable y una acción'};
}

/* ── muestra ── */
const Z = {90: 1.6449, 95: 1.96, 99: 2.5758};
const techo = x => Math.ceil(x - 1e-9), finita = (n0, N) => N > 0 ? n0 / (1 + (n0 - 1) / N) : n0;
const nProp = ({p, e, conf, N}) => techo(finita(Z[conf] ** 2 * (p / 100) * (1 - p / 100) / (e / 100) ** 2, N));
const nMedia = ({s, e, conf, N}) => techo(finita((Z[conf] * s / e) ** 2, N));
const conPerdidas = (n, per) => techo(n / (1 - per / 100));
const azar = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
/* 100 muestras de una población con proporción real p: ¿cuántos intervalos la contienen? */
function simulaIC({p, n, conf}, semilla) {
  const r = azar(semilla), P = p / 100, z = Z[conf], o = [];
  for (let k = 0; k < 100; k++) { let x = 0; for (let i = 0; i < n; i++) if (r() < P) x++; const f = x / n, m = z * Math.sqrt(f * (1 - f) / n); o.push({a: Math.max(0, f - m), b: Math.min(1, f + m), f, ok: f - m <= P && P <= f + m}); }
  return o;
}
/* saturación: cada entrevista menciona algunos de los temas posibles; se cuentan los nuevos */
function simulaSat({temas, comun}, semilla) {
  const r = azar(semilla), pr = Array.from({length: temas}, () => Math.min(.95, Math.max(.03, comun / 100 * (0.35 + 1.3 * r())))), v = new Set(), o = [];
  for (let k = 0; k < 30; k++) { let nu = 0; pr.forEach((q, i) => { if (r() < q && !v.has(i)) { v.add(i); nu++; } }); o.push({nu, ac: v.size}); }
  return o;
}

/* ── cronograma (semanas desde 1) ── */
const finT = x => x.i + x.d - 1;
function hayCiclo(ts, id, pre) { let k = pre, n = 0; while (k && n++ < 50) { if (k === id) return true; k = (ts.find(x => x.id === k) || {}).pre; } return n >= 50; }
const conflictos = ts => ts.filter(x => { const p = ts.find(y => y.id === x.pre); return p && x.i <= finT(p); });
/* retrasa una actividad y empuja, en cadena, lo que depende de ella */
function retrasa(ts, id, sem) {
  const o = ts.map(x => ({...x})), y = o.find(x => x.id === id); if (!y) return o; y.d += sem;
  for (let k = 0; k < o.length; k++) o.forEach(x => { const p = o.find(z => z.id === x.pre); if (p && x.i <= finT(p)) x.i = finT(p) + 1; });
  return o;
}
const finProyecto = ts => ts.reduce((m, x) => Math.max(m, finT(x)), 0);

/* ── bibliografía ── */
function leeRef(l) {
  const x = l.trim().replace(/^\s*(?:\[\d+\]|\d{1,2}[.)]|[-•*])\s+/, ''), m = x.match(/\(\s*(\d{4})[a-z]?\s*(?:,[^)]*)?\)/), sf = /\((?:s\.\s?f\.|n\.\s?d\.)\)/i.test(x);
  const doi = ((x.match(/10\.\d{4,9}\/[^\s"<>]+/) || [''])[0]).replace(/[.,;)]+$/, ''), pos = m ? m.index : -1, autor = pos > 0 ? x.slice(0, pos).trim() : '', mal = [];
  const otro = (x.match(/\b(19|20)\d{2}\b/) || [])[0];
  if (/^(https?:\/\/|www\.)\S+$/i.test(x)) mal.push('url');
  else {
    if (!m && !sf) mal.push('anio');
    if ((m || sf) && !/^[^()]{2,}/.test(x)) mal.push('autor');
    else if (m && !/,\s*\p{Lu}\.|\.$/u.test(autor)) mal.push('autor');
    if ((m || sf) && !/\)\.\s/.test(x)) mal.push('punto');
    if (palabras(x) < 7) mal.push('corta');
  }
  return {x, anio: m ? +m[1] : otro ? +otro : null, autor, ape: normaliza((autor || x).split(',')[0]), nom: (autor || x).split(',')[0].slice(0, 30), doi, mal};
}
const leeRefs = tx => String(tx || '').split('\n').map(l => l.trim()).filter(l => l.length > 3).map(leeRef);
function leeCitas(tx) {
  const o = [], add = (a, y) => { const ap = normaliza(a.replace(/^(véase|ver|see|cf\.?|vide)\s+/i, '').split(/,|\s(?:y|e|&|and)\s|\set al/)[0]); if (ap && ap.length < 60) o.push({ape: ap, anio: +y, x: `${a.trim().replace(/,$/, '')}, ${y}`}); };
  for (const m of String(tx || '').matchAll(/\(([^()]*\b(?:19|20)\d{2}[a-z]?[^()]*)\)/g)) for (const p of m[1].split(';')) { const q = p.match(/^\s*(\D*\p{L}\D*?),?\s*((?:19|20)\d{2})/u); if (q && /\p{Lu}/u.test(q[1])) add(q[1], q[2]); }
  for (const m of String(tx || '').matchAll(/(\p{Lu}[\p{L}'’-]+(?:\s(?:y|e|&|and)\s\p{Lu}[\p{L}'’-]+|\set al\.?)?)\s\(((?:19|20)\d{2})[a-z]?\)/gu)) add(m[1], m[2]);
  return [...new Map(o.map(c => [c.ape + c.anio, c])).values()];
}
function cruzaCitas(citas, refs) {
  const casa = (c, r) => r.anio === c.anio && (r.ape === c.ape || normaliza(r.autor).startsWith(c.ape));
  return {sinRef: citas.filter(c => !refs.some(r => casa(c, r))), sinCita: refs.filter(r => r.anio && r.autor && !citas.some(c => casa(c, r)))};
}

/* ── coherencia ── */
const nodoDe = (S, id) => [...S.obj.e, ...S.vars, ...S.anas, ...S.tareas].find(x => x.id === id);
const unido = (S, a, b) => S.enl.includes(a + '>' + b);
const parValido = (a, b) => /^ov|^va|^ot/.test(a[0] + b[0]);
const incompat = (S) => S.enl.map(e => e.split('>')).filter(([a, b]) => a[0] === 'v' && b[0] === 'a').filter(([a, b]) => { const v = nodoDe(S, a), k = nodoDe(S, b); if (!v || !k) return false; const T = TECN[k.c]; return ![...T.v, ...(T.g || [])].includes(v.t); });
function coherencia(S) {
  const h = [], O = S.obj.e.filter(o => o.x.trim()), con = (a, l) => S.enl.some(e => { const [x, y] = e.split('>'); return x === a && y[0] === l; }), rec = (b, l) => S.enl.some(e => { const [x, y] = e.split('>'); return y === b && x[0] === l; });
  let tot = 0, bien = 0; const c = (ok, k, a, ids) => { tot++; if (ok) bien++; else h.push({k, a, ids}); };
  O.forEach((o, i) => { c(con(o.id, 'v'), 'El objetivo {0} no tiene variable o categoría', [i + 1], [o.id]); c(con(o.id, 't'), 'El objetivo {0} no aparece en el cronograma', [i + 1], [o.id]); });
  S.vars.filter(v => v.n.trim()).forEach(v => { c(rec(v.id, 'o'), '«{0}» no responde a ningún objetivo', [v.n], [v.id]); c(con(v.id, 'a'), '«{0}» se mide, pero no se analiza', [v.n], [v.id]); });
  S.anas.forEach(a => c(rec(a.id, 'v'), '{0}: no analiza ninguna variable', [L(TECN[a.c].n)], [a.id]));
  incompat(S).forEach(([v, a]) => c(false, '{0} no es adecuada para «{1}» ({2})', [L(TECN[nodoDe(S, a).c].n), nodoDe(S, v).n, L(TIPOS[nodoDe(S, v).t])], [v, a]));
  return {h, tot, bien, pc: tot ? Math.round(bien / tot * 100) : 0, listo: O.length > 0};
}

/* ── texto completo de cada sección (redacción + lo construido en los laboratorios) ── */
function textoSec(S, id) {
  const x = S.secs[id] || '', o = [];
  if (id === 'objs') { if (S.obj.g) o.push(t('Objetivo general') + ': ' + S.obj.g); const e = S.obj.e.filter(y => y.x.trim()); if (e.length) o.push(t('Objetivos específicos') + ':\n' + e.map((y, i) => `${i + 1}. ${y.x}`).join('\n')); }
  if (x.trim()) o.push(x.trim());
  if (id === 'metodo') { const v = S.vars.filter(y => y.n.trim()); if (v.length) o.push(t('Variables') + ':\n' + v.map(y => `- ${y.n} (${L(TIPOS[y.t])}): ${y.op || '…'}. ${y.ins || '…'}`).join('\n')); if (S.mues) o.push(t('Muestra') + ': ' + fraseMuestra(S.mues)); }
  if (id === 'analisis' && S.anas.length) o.push(t('Técnicas') + ': ' + S.anas.map(a => L(TECN[a.c].n)).join('; ') + '.');
  if (id === 'crono' && S.tareas.length) o.push(S.tareas.map(y => `- ${y.n || '…'}: ${t('semanas {0} a {1}', y.i, finT(y))}`).join('\n'));
  return o.join('\n\n');
}
function fraseMuestra(m) {
  if (m.modo === 'censo') return t('se incluye a todo el universo ({0} personas o casos)', m.N);
  if (m.modo === 'cual') return t('unas {0} entrevistas, con criterio de saturación', m.n);
  const b = m.modo === 'prop' ? t('{0} participantes para estimar una proporción de {1} % con ±{2} puntos y {3} % de confianza', m.n, m.p, m.e, m.conf) : t('{0} participantes para estimar una media con desviación {1}, error ±{2} y {3} % de confianza', m.n, m.s, m.e, m.conf);
  return b + (m.N ? t('; universo de {0}', m.N) : '') + (m.per ? t('; {0} % de pérdidas previstas', m.per) : '');
}
const todoTexto = S => [S.titulo, ...IDS.map(i => textoSec(S, i))].join('\n\n');
const paginas = S => Math.max(1, Math.ceil(todoTexto(S).split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 62)), 0) / 46));

/* ── comprobaciones objetivas: est = ok | av (revisar) | no (no cumple) | nd (sin datos) ── */
function evalua(S, anio = new Date().getFullYear()) {
  const o = [], c = (id, sec, est, k, ...a) => o.push({id, sec, est, k, a}), T = id => (S.secs[id] || '').trim(), G = S.G, N = id => sinT(T(id));
  if (!T('resumen')) c('res', 'resumen', 'nd', 'Sin escribir');
  else { const q = S.preg.texto.trim(), hay = q && normaliza(T('resumen')).includes(normaliza(q)); if (hay) c('resq', 'resumen', 'ok', 'Contiene tu pregunta central'); else if (/\?/.test(T('resumen'))) c('resq', 'resumen', q ? 'av' : 'ok', q ? 'Hay una pregunta, pero no es la que construiste en el laboratorio' : 'Contiene una pregunta'); else c('resq', 'resumen', 'no', 'No aparece la pregunta central'); }
  c('opc', 'justif', S.opcion ? 'ok' : 'no', S.opcion ? 'Opción de vinculación elegida' : 'Falta elegir la opción de vinculación');
  c('jus', 'justif', T('justif') ? 'ok' : 'nd', T('justif') ? 'Justificación escrita' : 'Sin escribir');
  if (!T('plant')) c('pla', 'plant', 'nd', 'Sin escribir'); else { c('plaq', 'plant', /\?/.test(T('plant')) ? 'ok' : 'no', /\?/.test(T('plant')) ? 'Incluye al menos una interrogante' : 'No aparece ninguna interrogante'); c('plac', 'plant', leeCitas(T('plant')).length ? 'ok' : 'av', leeCitas(T('plant')).length ? 'Se apoya en fuentes citadas' : 'No cita ninguna fuente que sostenga la situación descrita'); }
  const E = S.obj.e.filter(x => x.x.trim());
  c('obg', 'objs', S.obj.g.trim() ? 'ok' : T('objs') ? 'av' : 'nd', S.obj.g.trim() ? 'Objetivo general escrito' : 'Falta el objetivo general en el laboratorio');
  if (!E.length) c('obe', 'objs', 'nd', 'Sin objetivos específicos'); else { const m = E.map((x, i) => [i + 1, revisaObjetivo(x.x)]).filter(x => x[1].est !== 'ok'); c('obe', 'objs', m.some(x => x[1].est === 'no') ? 'no' : m.length ? 'av' : 'ok', m.length ? 'Objetivos específicos por revisar: {0}' : 'Todos los específicos tienen un verbo observable', m.map(x => x[0]).join(', ')); }
  c('met', 'metodo', T('metodo') ? 'ok' : 'nd', T('metodo') ? 'Procedimiento escrito' : 'Sin escribir');
  const V = S.vars.filter(v => v.n.trim()), sin = V.filter(v => !v.op.trim() || !v.ins.trim());
  c('var', 'metodo', !V.length ? 'nd' : sin.length ? 'no' : 'ok', !V.length ? 'Sin variables o categorías definidas' : sin.length ? 'Sin definición operacional o instrumento: {0}' : 'Todas las variables tienen definición e instrumento', sin.map(v => v.n).join(', '));
  const univ = /universo|poblacion|population|populacao/.test(N('metodo')), mu = S.mues || /muestra|censo|sample|census|amostra|saturacion|saturation|saturacao/.test(N('metodo'));
  c('mue', 'metodo', !T('metodo') && !S.mues ? 'nd' : univ && mu ? 'ok' : 'av', univ && mu ? 'Indica universo y muestra' : 'Falta indicar el universo o la muestra');
  const enf = (N('analisis').match(/cuantitativ|cualitativ|mixt|quantitativ|qualitativ|mixed|mist[oa]/) || [])[0];
  c('ana', 'analisis', !T('analisis') ? 'nd' : enf ? 'ok' : 'no', !T('analisis') ? 'Sin escribir' : enf ? 'Declara el enfoque del análisis' : 'No dice si será cuantitativo, cualitativo o mixto');
  const lin = T('capit').split('\n').filter(l => l.trim()).length; c('cap', 'capit', !lin ? 'nd' : lin >= 4 && /\d\.\d/.test(T('capit')) ? 'ok' : 'av', !lin ? 'Sin escribir' : lin >= 4 && /\d\.\d/.test(T('capit')) ? 'Índice con capítulos y apartados' : 'El índice no parece desglosado: añade apartados (1.1, 1.2…)');
  if (!S.tareas.length) c('cro', 'crono', 'nd', 'Sin actividades en el Gantt');
  else { const f = finProyecto(S.tareas), M = semMax(G), cf = conflictos(S.tareas); c('cro', 'crono', f > M ? 'no' : f === M ? 'av' : 'ok', f > M ? 'Termina en la semana {0} y el máximo es la {1}' : f === M ? 'Termina justo en la semana {0}: no queda margen' : 'Termina en la semana {0} de {1}: hay margen', f, M); c('crod', 'crono', cf.length ? 'no' : 'ok', cf.length ? 'Empieza antes de que acabe la actividad de la que depende: {0}' : 'Las dependencias se respetan', cf.map(x => x.n).join(', ')); }
  const R = leeRefs(S.secs.biblio);
  if (!R.length) c('bib', 'biblio', 'nd', 'Sin escribir');
  else {
    c('bib', 'biblio', R.length < G.refMin || R.length > G.refMax ? 'no' : 'ok', '{0} fuentes (la guía pide entre {1} y {2})', R.length, G.refMin, G.refMax);
    const v = R.filter(r => r.anio && anio - r.anio > G.vig); c('bibv', 'biblio', v.length ? 'no' : 'ok', v.length ? 'Con más de {0} años: {1}' : 'Todas las fechadas tienen {0} años o menos', G.vig, v.map(r => `${r.nom} ${r.anio}`).join('; '));
    const f = R.filter(r => r.mal.length); c('biba', 'biblio', f.length ? 'av' : 'ok', f.length ? 'Referencias con el formato por revisar: {0}' : 'Todas tienen autor, año y puntuación básica de APA', f.length);
    const x = cruzaCitas(leeCitas(IDS.filter(i => i !== 'biblio').map(i => S.secs[i]).join('\n')), R); c('bibc', 'biblio', x.sinRef.length ? 'no' : x.sinCita.length ? 'av' : 'ok', x.sinRef.length ? 'Citadas en el texto y ausentes de la lista: {0}' : x.sinCita.length ? 'En la lista, pero sin citar: {0}' : 'Citas y lista coinciden', (x.sinRef.length ? x.sinRef.map(y => y.x) : x.sinCita.map(y => `${y.nom} ${y.anio}`)).join('; '));
  }
  c('ane', 'anexos', T('anexos') ? 'ok' : 'nd', T('anexos') ? 'Hay contenido en anexos: comprueba que esté el instrumento completo' : 'Falta el instrumento');
  const K = coherencia(S); if (K.listo) c('coh', 'objs', K.h.length ? 'av' : 'ok', K.h.length ? 'Huecos en el mapa: {0}' : 'Mapa de coherencia sin huecos', K.h.length);
  const pg = paginas(S); if (IDS.some(T)) c('pag', '', pg > G.maxPag ? 'no' : 'ok', pg > G.maxPag ? 'Unas {0} páginas de texto: supera el máximo de {1}' : 'Unas {0} páginas de texto (máximo {1})', pg, G.maxPag);
  return o;
}
/* estado de una sección: el peor de sus comprobaciones, salvo que esté vacía */
const estSec = (ev, id) => { const e = ev.filter(x => x.sec === id).map(x => x.est); return e.length && e.every(x => x === 'nd' || (id === 'justif' && x === 'no')) ? 'nd' : e.includes('no') ? 'no' : e.includes('av') || e.includes('nd') ? 'av' : 'ok'; };

/* ── repaso espaciado (cajas de Leitner) ── */
const DIAS = [0, 1, 3, 7, 16, 35];
function anotaItem(pr, id, ok, conf, hoy) { const x = pr.items[id] || {c: 0, px: 0, ok: 0, n: 0}; x.n++; if (ok) { x.ok++; x.c = Math.min(5, x.c + 1); } else x.c = 1; x.px = hoy + DIAS[x.c]; pr.items[id] = x; pr.conf.push([conf, ok ? 1 : 0]); return x; }
function colaRepaso(pr, flojas, hoy, n = 6) {
  const toca = ITEMS.filter(i => pr.items[i.id] && pr.items[i.id].px <= hoy).sort((a, b) => pr.items[a.id].px - pr.items[b.id].px || pr.items[a.id].c - pr.items[b.id].c).map(i => ({i, por: 'toca'}));
  const nuevo = ITEMS.filter(i => !pr.items[i.id]).map((i, k) => ({i, por: flojas.includes(i.sec) ? 'floja' : 'nuevo', k})).sort((a, b) => (a.por === 'floja' ? 0 : 1) - (b.por === 'floja' ? 0 : 1) || a.k - b.k);
  const src = [...toca, ...nuevo], out = [];   // intercalado: no repite sección en dos preguntas seguidas si se puede evitar
  while (out.length < n && src.length) { const u = out.at(-1), k = src.findIndex(x => !u || x.i.sec !== u.i.sec); out.push(src.splice(k < 0 ? 0 : k, 1)[0]); }
  return out;
}
const baraja = (a, semilla) => { const r = azar(semilla), o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

/* ── preguntas del comité: primero los huecos reales del protocolo, luego el banco ── */
const HUECO_Q = {obe: ['met', '¿Cómo sabremos que cumpliste el objetivo «{0}»?'], var: ['met', '¿Cómo medirás exactamente «{0}» y con qué instrumento?'], mue: ['met', '¿A quién incluye tu universo y cómo elegirás a los participantes?'], ana: ['met', '¿Tu análisis será cuantitativo, cualitativo o mixto, y por qué?'], cro: ['via', '¿Qué harás si una actividad se retrasa tres semanas?'], crod: ['via', 'Tu cronograma empieza una actividad antes de terminar la anterior. ¿Cómo lo harás?'], bibv: ['tem', 'Varias de tus fuentes son antiguas. ¿Por qué siguen siendo válidas?'], bib: ['tem', '¿Qué fuentes te falta revisar antes de empezar?'], bibc: ['tem', 'Citas trabajos que no están en tu bibliografía. ¿De dónde salen?'], plac: ['tem', '¿Qué evidencia demuestra que el problema existe?'], coh: ['met', '¿Qué parte de tu plan no está conectada con tus objetivos y por qué la mantienes?'], opc: ['via', '¿Qué opción de vinculación elegiste y quién usará los resultados?']};
function preguntasComite(S, ev, n, semilla) {
  const arg = {obe: () => S.obj.e.find(x => revisaObjetivo(x.x).est !== 'ok')?.x, var: () => S.vars.find(v => !v.op.trim() || !v.ins.trim())?.n};
  const h = baraja(ev.filter(x => ['no', 'av'].includes(x.est) && HUECO_Q[x.id]).map(x => ({k: HUECO_Q[x.id][0], q: t(HUECO_Q[x.id][1], String(arg[x.id]?.() || '').replace(/\.$/, '')), hueco: true})), semilla).slice(0, Math.ceil(n * .6));
  const b = baraja(Object.entries(COMITE).flatMap(([k, v]) => v.q.map(q => ({k, q: L(q)}))), semilla + 1);
  return [...h, ...b].slice(0, n);
}

/* ── comparación de versiones por palabras ── */
function difPal(a, b) {
  const A = String(a).split(/(\s+)/).filter(Boolean), B = String(b).split(/(\s+)/).filter(Boolean); if (A.length * B.length > 4e6) return [['-', a], ['+', b]];
  const w = B.length + 1, M = new Uint16Array((A.length + 1) * w); for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) M[i * w + j] = A[i] === B[j] ? M[(i + 1) * w + j + 1] + 1 : Math.max(M[(i + 1) * w + j], M[i * w + j + 1]);
  const o = [], add = (k, x) => { const u = o.at(-1); if (u && u[0] === k) u[1] += x; else o.push([k, x]); }; let i = 0, j = 0;
  while (i < A.length || j < B.length) { if (i < A.length && j < B.length && A[i] === B[j]) { add('=', A[i]); i++; j++; } else if (j >= B.length || (i < A.length && M[(i + 1) * w + j] >= M[i * w + j + 1])) add('-', A[i++]); else add('+', B[j++]); }
  return o;
}

/* ── importar un protocolo ya escrito: reparte el texto por encabezados ── */
const ENC = {resumen: /^(resumen|abstract|resumo)\b/, justif: /^(justificacion|rationale|justification|justificacao|justificativa)\b/, plant: /^(planteamiento|problem statement|statement of the problem|problema|formulacao do problema)\b/, objs: /^(objetivos?|objectives?)\b/, metodo: /^(metodo|metodologia|method|methods|methodology)\b/, analisis: /^(plan de analisis|analysis plan|plano de analise|analisis de (los )?(datos|resultados))\b/, capit: /^(propuesta capitular|chapter outline|proposed chapters|proposta de capitulos|indice propuesto)\b/, crono: /^(cronograma|schedule|timeline)\b/, biblio: /^(bibliografia|referencias|references|bibliography)\b/, anexos: /^(anexos?|appendix|appendices|apendices?)\b/};
function reparte(tx) {
  const ls = String(tx || '').replace(/\r/g, '').split('\n'), cuerpos = Object.fromEntries(IDS.map(i => [i, []])); let act = -1, buf = null;
  for (const l of ls) {
    const n = normaliza(l.replace(/^\s*(?:\d{1,2}|[ivx]{1,4})\s*[.)-]+\s*/i, '')), corta = palabras(l) <= 28 && !/[?:;]\s*\S{3}/.test(l) && !/[.]\s*$/.test(l.replace(/^\s*\d+\.\s*/, '')), h = corta ? IDS.find(i => ENC[i].test(n)) : null, k = h ? IDS.indexOf(h) : -1;
    if (h && (k > act || h === 'resumen')) { act = k; buf = []; cuerpos[h].push(buf); continue; }
    if (buf) buf.push(l);
  }
  return Object.fromEntries(IDS.map(i => [i, cuerpos[i].map(b => b.join('\n').replace(/\n{3,}/g, '\n\n').trim()).filter(Boolean).at(-1) || '']));   // la última aparición: la primera suele ser el índice
}
function leeObjetivos(tx) {
  const ls = String(tx || '').replace(/(Objetivos?\s+(general|espec[ií]ficos?)|(General|Specific)\s+objectives?)\s*:?/gi, '\n@$1\n').split('\n').map(l => l.trim().replace(/^(?:[-•*–]|\d{1,2}[.)]|[a-z][.)])\s*/i, '')).filter(Boolean); let g = '', modo = 'g'; const e = [];
  for (const l of ls) { if (l[0] === '@') { modo = /espec|specific/i.test(l) ? 'e' : 'g'; continue; } if (modo === 'g' && !g) g = l; else e.push(l); }
  return {g, e};
}
/* reglas numéricas que se reconocen en el texto de una guía */
function extraeReglas(tx) {
  const s = sinT(tx), W = {uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12, three: 3, four: 4, five: 5, six: 6, twelve: 12, quatro: 4, sete: 7, oito: 8, dez: 10, doze: 12}, nn = x => W[x] || +x, o = {}, num = '(\\d{1,3}|' + Object.keys(W).join('|') + ')';
  let m = s.match(new RegExp('(?:exced\\p{L}*|maxim\\p{L}*|exceed|superar|hasta|ate|limite)\\D{0,40}?' + num + '\\s*(?:paginas|cuartillas|pages)', 'u')) || s.match(new RegExp(num + '\\s*(?:paginas|cuartillas|pages)')); if (m) o.maxPag = nn(m[1]);
  m = s.match(new RegExp('\\b' + num + '\\s*(?:meses|months)')); if (m) o.maxMeses = nn(m[1]);
  m = s.match(/(?:entre|between|de|from)?\s*(\d{1,3})\s*(?:y|a|e|and|to|-)\s*(\d{1,3})\s*(?:,|\)|fuentes|referencias|sources|references|fontes|referencias)/); if (m && +m[2] > +m[1]) { o.refMin = +m[1]; o.refMax = +m[2]; }
  m = s.match(new RegExp('\\b' + num + '\\s*(?:anos|years)')); if (m) o.vig = nn(m[1]);
  return o;
}
/* además de correo y teléfonos (scrub): CURP, teléfonos de México y número de cuenta */
function enmascara(tx, nombre) {
  let n = 0; const r = String(tx || '').replace(/\b[A-Z]{4}\d{6}[HMX][A-Z]{5}[A-Z0-9]\d\b/g, () => { n++; return '[ID]'; }).replace(/((?:n[oúu]\.?|n[uú]mero|number)\s*(?:de\s+)?(?:cuenta|control|matr[ií]cula|student|account)\D{0,6})\d{5,12}/gi, (_, a) => { n++; return a + '[ID]'; }).replace(/(?:\+?52[\s.-]?)?(?:\(\d{2,3}\)\s?|\b\d{2,3}[\s-])\d{3,4}[\s-]\d{4}\b/g, () => { n++; return '[TEL]'; });
  const s = scrub(r, nombre); return {tx: s.t, n: n + s.n};
}
