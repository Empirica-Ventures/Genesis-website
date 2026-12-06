// Lead storage for the leads portal: one small JSON file per form submission in the Vercel Blob
// store, under leads/. Files are private (readable only with the store's token); if the store
// doesn't accept private files, a lead is saved as a public file whose name has 128 random bits,
// and that name is never shown anywhere but the logged-in portal.
'use strict';

const crypto = require('crypto');
const { put, list, get } = require('@vercel/blob');

const PREFIX = 'leads/';
const COLUMNS = ['id', 'receivedAt', 'form', 'file', 'name', 'role', 'school', 'area', 'phone', 'whatsapp', 'email', 'grades', 'notes', 'source', 'page'];

async function saveLead(fields) {
  const now = new Date();
  const id = now.toISOString().replace(/[-:.]/g, '').slice(0, 15) + '-' + crypto.randomBytes(16).toString('hex');
  const lead = { id, receivedAt: now.toISOString() };
  for (const k of COLUMNS) if (!(k in lead)) lead[k] = typeof fields[k] === 'string' ? fields[k] : '';
  const body = JSON.stringify(lead);
  const opts = { contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false };
  try {
    await put(`${PREFIX}${id}.json`, body, { ...opts, access: 'private' });
  } catch (err) {
    console.error('Private lead save failed, saving as an unlisted public file instead:', err && err.message);
    await put(`${PREFIX}${id}.json`, body, { ...opts, access: 'public', cacheControlMaxAge: 60 });
  }
  return lead;
}

async function readOne(blob) {
  try {
    const r = await get(blob.pathname, { access: 'private', useCache: false });
    if (r && r.statusCode === 200) return JSON.parse(await new Response(r.stream).text());
  } catch (err) {
    // not a private file (saved by the fallback above): read it by URL below
  }
  const r = await fetch(blob.url, { cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return JSON.parse(await r.text());
}

// Every saved lead, newest first.
async function listLeads() {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix: PREFIX, limit: 1000, cursor });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const leads = [];
  for (let i = 0; i < blobs.length; i += 20) {
    const batch = await Promise.all(blobs.slice(i, i + 20).map((b) => readOne(b).catch((err) => {
      console.error('Could not read lead', b.pathname, err && err.message);
      return null;
    })));
    leads.push(...batch.filter(Boolean));
  }
  return leads.sort((a, b) => String(b.receivedAt).localeCompare(String(a.receivedAt)));
}

// CSV for spreadsheets. A cell starting with = + - @ is prefixed with ' so a spreadsheet never runs it as a formula.
function toCsv(leads) {
  const cell = (v) => {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return [COLUMNS.join(','), ...leads.map((l) => COLUMNS.map((k) => cell(l[k])).join(','))].join('\r\n') + '\r\n';
}

module.exports = { saveLead, listLeads, toCsv, COLUMNS };
