import ICAL from './ical.min.js';
const two = n => String(n).padStart(2, '0');
const day = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, time = d => `${two(d.getHours())}:${two(d.getMinutes())}`;

export function calLink(s) {
  const u = (s || '').trim().replace(/^webcal:/i, 'https:');
  return /^https:\/\/p\d{1,4}-(caldav|calendars)\.icloud\.com\/published\/2\/[\w-]+$/.test(u) ? u : '';
}
// Geeft per dag losse regels terug: {d: datum, n: titel, f: van, e: tot, all: hele dag}
export function readCalendar(text, from, to) {
  const cal = new ICAL.Component(ICAL.parse(text)), out = [];
  for (const z of cal.getAllSubcomponents('vtimezone')) { const tz = new ICAL.Timezone(z); if (tz.tzid) ICAL.TimezoneService.register(tz.tzid, tz); }
  const main = new Map(), extra = [];
  for (const c of cal.getAllSubcomponents('vevent')) {
    const e = new ICAL.Event(c);
    if (!e.startDate) continue;
    if (c.hasProperty('recurrence-id')) extra.push(e); else main.set(e.uid, e);
  }
  for (const x of extra) { const m = main.get(x.uid); if (m) m.relateException(x); else main.set(x.uid + x.recurrenceId, x); }
  const add = (item, a, b) => {
    if (String(item.component.getFirstPropertyValue('status')).toUpperCase() === 'CANCELLED') return;
    const n = (item.summary || 'Afspraak').slice(0, 120);
    if (a.isDate) {
      const last = new Date(b.year, b.month - 1, b.day);
      let d = new Date(a.year, a.month - 1, a.day), i = 0;
      do { if (d >= from && d <= to) out.push({ d: day(d), n, f: '', e: '', all: 1 }); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); } while (d < last && ++i < 400);
    } else {
      const s = a.toJSDate(), e = b.toJSDate();
      let d = new Date(s.getFullYear(), s.getMonth(), s.getDate()), i = 0;
      do {
        const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
        if (d >= from && d <= to) out.push({ d: day(d), n, f: s > d ? time(s) : '00:00', e: e < next ? time(e) : '24:00' });
        d = next;
      } while (d < e && ++i < 400);
    }
  };
  for (const e of main.values()) {
    try {
      if (!e.isRecurring()) { add(e, e.startDate, e.endDate); continue; }
      const it = e.iterator(); let n, i = 0;
      while ((n = it.next()) && ++i < 6000) {
        if (n.toJSDate() > to) break;
        if (n.toJSDate() < new Date(from - 40 * 864e5)) continue;
        const o = e.getOccurrenceDetails(n); add(o.item, o.startDate, o.endDate);
      }
    } catch (x) { console.warn('afspraak overgeslagen', x); }
  }
  return out.sort((a, b) => a.d + a.f < b.d + b.f ? -1 : 1).slice(0, 4000);
}
