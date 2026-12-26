// Versleuteld delen tussen twee telefoons. De database ziet alleen onleesbare regels.
const te = new TextEncoder(), td = new TextDecoder();
export const b64 = u => btoa(Array.from(new Uint8Array(u), c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

export const newCode = () => b64(crypto.getRandomValues(new Uint8Array(32)));
export const pack = c => 'thuis1.' + b64(te.encode(JSON.stringify([c.url, c.key, c.code])));
export function unpack(s) {
  const m = /thuis1\.([\w-]+)/.exec(s || '');
  try {
    const [url, key, code] = JSON.parse(td.decode(unb64(m[1])));
    if (!cleanUrl(url) || unb64(code).length !== 32) throw 0;
    return { url: cleanUrl(url), key, code };
  } catch { throw new Error('Deze koppelcode klopt niet. Kopieer hem helemaal.'); }
}
export const cleanUrl = u => (/^https:\/\/[a-z0-9]+\.supabase\.co/.exec((u || '').trim()) || [''])[0];

// Elk onderdeel is een eigen regel, zodat jullie tegelijk iets kunnen aanpassen zonder elkaars werk te wissen.
const LISTS = { h: 'people', d: 'dishes', x: 'extra', c: 'chores', f: 'fix', s: 'goals' }, MAPS = { r: 'rondes', w: 'week', g: 'got', v: 'stock', o: 'often' };
export function flat(S) {
  const m = new Map(), add = (p, v) => m.set(p, JSON.stringify(v));
  add('names', S.names); add('joint', S.joint); add('cal', S.cal || '');
  if (Object.keys(S.uit).length) add('uit', S.uit);
  for (const k in LISTS) for (const o of S[LISTS[k]]) add(k + '/' + o.id, o);
  for (const k in MAPS) for (const i in S[MAPS[k]]) add(k + '/' + i, S[MAPS[k]][i]);
  for (const mo in S.paid) for (const w in S.paid[mo]) add(`y/${mo}/${w}`, 1);
  for (const { tasks, ...p } of S.projects) { add('p/' + p.id, p); for (const t of tasks) add(`t/${p.id}/${t.id}`, t); }
  return m;
}
export function put(S, path, v) {
  const [k, a, ...r] = path.split('/'), b = r.join('/');
  const set = (list, id, val) => {
    const i = list.findIndex(o => o.id === id);
    if (val == null) { if (i >= 0) list.splice(i, 1); } else if (i >= 0) list[i] = val; else { list.push(val); list.sort((x, y) => x.id < y.id ? -1 : 1); }
  };
  if (path === 'names' || path === 'joint') { if (v) S[path] = v; }
  else if (path === 'cal') S.cal = v || '';
  else if (path === 'uit') S.uit = v || {};
  else if (LISTS[k]) set(S[LISTS[k]], a, v);
  else if (MAPS[k]) { const i = path.slice(2); if (v == null) delete S[MAPS[k]][i]; else S[MAPS[k]][i] = v; }
  else if (k === 'y') { const o = S.paid[a] ||= {}; if (v == null) delete o[b]; else o[b] = 1; }
  else if (k === 'p') { const old = S.projects.find(p => p.id === a); set(S.projects, a, v && { ...v, tasks: old ? old.tasks : [] }); }
  else if (k === 't') {
    let p = S.projects.find(p => p.id === a);
    if (!p && v) { p = { id: a, n: '', key: '2000-01-01', kn: '', phases: [], tasks: [] }; S.projects.push(p); }
    if (p) set(p.tasks, b, v);
  }
}
// Een taak kan eerder binnenkomen dan zijn plan. Verweesde plannen blijven verborgen.
export const whole = S => S.projects.filter(p => p.n);

export async function open(conf) {
  const base = await crypto.subtle.importKey('raw', unb64(conf.code), 'HKDF', false, ['deriveKey', 'deriveBits']);
  const how = n => ({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: te.encode('thuis ' + n) });
  const aes = await crypto.subtle.deriveKey(how('inhoud'), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const mac = await crypto.subtle.deriveKey(how('naam'), base, { name: 'HMAC', hash: 'SHA-256', length: 256 }, false, ['sign']);
  const token = b64(await crypto.subtle.deriveBits(how('toegang'), base, 256));
  const rowId = async p => b64(await crypto.subtle.sign('HMAC', mac, te.encode(p)));
  async function rpc(fn, body, ms = 20000) {
    const c = new AbortController(), timer = setTimeout(() => c.abort(), ms);
    try {
      const r = await fetch(`${conf.url}/rest/v1/rpc/${fn}`, { method: 'POST', signal: c.signal, cache: 'no-store', referrerPolicy: 'no-referrer',
        headers: { apikey: conf.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, ...body }) });
      const j = await r.json().catch(() => null);
      if (!r.ok) { const e = new Error((j && j.message) || 'status ' + r.status); e.status = r.status; throw e; }
      return j;
    } finally { clearTimeout(timer); }
  }
  return {
    begin: () => rpc('thuis_begin', {}),
    agenda: link => rpc('thuis_agenda', { link }),
    async push(rows) { // [[pad, waarde of null]]
      for (let i = 0; i < rows.length; i += 200) {
        const out = await Promise.all(rows.slice(i, i + 200).map(async ([p, v]) => {
          const iv = crypto.getRandomValues(new Uint8Array(12)), id = await rowId(p);
          const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(id) }, aes, te.encode(JSON.stringify([p, v]))));
          return [id, b64(iv) + '.' + b64(c)];
        }));
        await rpc('thuis_bewaar', { regels: out });
      }
    },
    async pull(rev) {
      const got = [];
      for (;;) {
        const rows = await rpc('thuis_haal', { vanaf: rev });
        for (const [id, data, r] of rows) {
          rev = r;
          try {
            const [iv, c] = data.split('.');
            got.push(JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv), additionalData: te.encode(id) }, aes, unb64(c)))));
          } catch { console.warn('regel overgeslagen'); }
        }
        if (rows.length < 1000) return { rev, got };
      }
    }
  };
}
