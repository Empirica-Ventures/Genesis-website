// POST /api/lead
//   download form: { form: 'download', file, page, name, school, city, phone, whatsapp, email }
//   (the city is saved in the "area" column, which the contact form uses for its city / area)
//   contact form:  { form: 'contact', page, name, role, school, area, phone, email, grades, notes, source }
//   /products page (products.html):
//     Home Schooling order: { form: 'order', file, page, name, phone, email, area (address, city), grades (ages), notes (projects × qty), source }
//     Madaris / teacher training request: { form: 'madaris' | 'training', file, page, name, phone, email, school (madrasa / school), area (city), notes, source }
// Saves the lead for the leads portal (team-leads.html, read back by /api/leads) and, for every form but
// the contact form, forwards it to the owner's WhatsApp through CallMeBot
// (https://www.callmebot.com/blog/free-api-whatsapp-messages/). Both forms call this alongside
// FormSubmit without waiting for it, so a slow or failed save or send never affects the visitor.
//
// Env vars (Vercel project settings, see .env.example):
//   CALLMEBOT_PHONE   the WhatsApp number that receives the alerts, e.g. +923001234567
//   CALLMEBOT_APIKEY  the key CallMeBot sent to that number
//   BLOB_READ_WRITE_TOKEN  set by the Vercel Blob store (also used by the team upload page)
'use strict';

const { saveLead } = require('./_leads');

const MAX_LEN = 200;
const MAX_NOTES = 1000;

function clean(value, max = MAX_LEN) {
  if (typeof value !== 'string') return '';
  // drop control characters (incl. newlines) so a field can't fake extra lines in the message
  return value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
}

// A Pakistani mobile as typed on the form (0300 1234567, +92 300..., 92300...) -> 923001234567
function waNumber(phone) {
  let d = phone.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '92' + d.slice(1);
  return d.length >= 10 && d.length <= 15 ? d : '';
}

function sameSite(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin fetches from some browsers omit it
  try {
    return new URL(origin).host === req.headers.host;
  } catch (err) {
    return false;
  }
}

async function sendWhatsApp(lead) {
  const to = process.env.CALLMEBOT_PHONE;
  const apikey = process.env.CALLMEBOT_APIKEY;
  if (!to || !apikey) {
    console.error('CALLMEBOT_PHONE or CALLMEBOT_APIKEY is not set; WhatsApp lead alert skipped');
    return 'not_configured';
  }
  const reply = waNumber(lead.whatsapp) || waNumber(lead.phone);
  const heading = { order: 'New Home Schooling order', madaris: 'New Madaris training request', training: 'New teacher training request' };
  const text = [
    heading[lead.form] || `New download: ${lead.file}`,
    `Name: ${lead.name}`,
    lead.school ? `${lead.form === 'madaris' ? 'Madrasa' : 'School'}: ${lead.school}` : '',
    lead.area ? `${lead.form === 'order' ? 'Address' : 'City'}: ${lead.area}` : '',
    `Phone: ${lead.phone}`,
    lead.whatsapp ? `WhatsApp: ${lead.whatsapp}` : '',
    `Email: ${lead.email || '-'}`,
    lead.form !== 'download' && lead.notes ? lead.notes : '',
    lead.page ? `Page: ${lead.page}` : '',
    reply ? `Reply: https://wa.me/${reply}` : '',
  ].filter(Boolean).join('\n');

  const url = 'https://api.callmebot.com/whatsapp.php?' + new URLSearchParams({ phone: to, text, apikey });
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) {
      console.error('CallMeBot answered', r.status, (await r.text()).slice(0, 300));
      return 'failed';
    }
    return 'sent';
  } catch (err) {
    console.error('CallMeBot request failed', err && err.message);
    return 'failed';
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!sameSite(req)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const FORMS = ['contact', 'order', 'madaris', 'training'];
  const form = FORMS.includes(body.form) ? body.form : 'download';
  const lead = {
    form,
    file: form === 'contact' ? '' : clean(body.file) || 'Download',
    page: clean(body.page),
    name: clean(body.name),
    role: clean(body.role),
    school: clean(body.school),
    area: clean(body.area) || clean(body.city),
    phone: clean(body.phone),
    whatsapp: clean(body.whatsapp),
    email: clean(body.email),
    grades: clean(body.grades),
    notes: clean(body.notes, MAX_NOTES),
    source: clean(body.source),
  };
  const complete = form === 'order' ? lead.area && lead.notes : lead.school;
  if (!lead.name || !complete || lead.phone.replace(/\D/g, '').length < 10) {
    return res.status(400).json({ error: 'Missing details' });
  }

  // save for the portal and send to WhatsApp side by side; one failing never stops the other
  const [saved, whatsapp] = await Promise.all([
    saveLead(lead).then(() => true, (err) => { console.error('Saving lead failed', err && err.message); return false; }),
    form !== 'contact' ? sendWhatsApp(lead) : Promise.resolve('skipped'),
  ]);
  const ok = saved || whatsapp === 'sent';
  return res.status(ok ? 200 : 502).json({ ok, saved, whatsapp });
};
