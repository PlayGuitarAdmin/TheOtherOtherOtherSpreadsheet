import { slotMech, sortSlots } from './mechs.js';
import { lineupStats } from './rules.js';
import { safeHttpUrl } from './urls.js';

// What a slot's Build column shows: a GrimMechs loadout or a saved team build.
export function slotBuild(slot, buildsById) {
  if (slot.grim) {
    const g = slot.grim;
    return { name: g.loadout, link: safeHttpUrl(g.link), title: `GrimMechs: ${g.name} (${g.variant})` };
  }
  const b = buildsById[slot.buildId];
  return b ? { name: b.name, link: safeHttpUrl(b.link), title: b.notes || b.name } : null;
}

// Names come from anyone who can edit pilots, builds and mechs. Keep them on one line, stop them closing the
// code block (backticks) and stop them pinging people (@everyone, <@id>) when a captain pastes the text.
const discordSafe = (s) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').replace(/`/g, "'").replace(/@/g, '@\u200b');

const pad = (s, n) => {
  const str = discordSafe(s);
  return str.length > n ? `${str.slice(0, n - 1)}…` : str.padEnd(n);
};

// Discord message for one or more drops. Lineups go in a code block so the
// columns line up in Discord's monospace font.
export function discordText({ event, drops, ctx }) {
  const { catalog, pilotsById, mapsById, buildsById } = ctx;
  const out = [`♠ **ACES WILD · ${event.name}**${event.date ? ` · ${event.date}` : ''}`];
  drops.forEach((drop, i) => {
    const slots = sortSlots(catalog, drop.slots || []);
    const st = lineupStats(catalog, slots);
    const map = mapsById[drop.map_id]?.name || 'Map TBD';
    out.push('');
    out.push(`**Drop ${i + 1}: ${map}** · ${st.filled}/${slots.length} pilots · ${st.tons} t`);
    out.push('```');
    let lastLance = null;
    slots.forEach((s, idx) => {
      if (s.lance && s.lance !== lastLance) {
        out.push(`-- ${discordSafe(s.lance).slice(0, 30)} --`);
        lastLance = s.lance;
      }
      const m = slotMech(catalog, s);
      const pilot = pilotsById[s.pilotId]?.name || '(open)';
      const mech = m ? m.code || m.chassis : '-';
      const tons = m ? `${m.tons}t ${m.wclass[0]}` : '';
      const build = discordSafe(slotBuild(s, buildsById)?.name).slice(0, 40);
      out.push(`${String(idx + 1).padStart(2)} ${pad(pilot, 16)} ${pad(mech, 14)} ${pad(tons, 7)} ${build}`.trimEnd());
    });
    out.push('```');
    if (drop.notes) out.push(`> ${discordSafe(drop.notes)}`);
  });
  return out.join('\n');
}

// A text cell starting with = + - @ (or tab/CR) would run as a formula in Google Sheets or Excel, so it gets a leading '.
const csvCell = (v) => {
  let s = String(v ?? '');
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(rows) {
  return rows.map((r) => r.map(csvCell).join(',')).join('\n');
}

export function lineupCsvRows({ event, drops, ctx }) {
  const { catalog, pilotsById, mapsById, buildsById } = ctx;
  const rows = [['Event', 'Date', 'Drop', 'Map', 'Slot', 'Lance', 'Pilot', 'Chassis', 'Variant', 'Tons', 'Class', 'Build', 'Build link', 'Result']];
  drops.forEach((drop, i) => {
    sortSlots(catalog, drop.slots || []).forEach((s, idx) => {
      const m = slotMech(catalog, s);
      const b = slotBuild(s, buildsById);
      rows.push([
        event.name, event.date, i + 1, mapsById[drop.map_id]?.name || '', idx + 1, s.lance || '',
        pilotsById[s.pilotId]?.name || '', m?.chassis || '', m?.code || '', m?.tons || '', m?.wclass || '',
        b?.name || '', b?.link || '', drop.result || '',
      ]);
    });
  });
  return rows;
}

export function downloadFile(filename, content, type = 'text/csv') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
