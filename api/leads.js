// GET /api/leads            -> { leads: [...] } newest first
// GET /api/leads?format=csv -> the same as a CSV download
// Allowed with the team session cookie (see /api/login, same password as the upload page) or with
// "Authorization: Bearer <LEADS_API_TOKEN>" for syncing the leads into the Claude sheet.
'use strict';

const crypto = require('crypto');
const { isAuthenticated } = require('./_auth');
const { listLeads, toCsv } = require('./_leads');

function hasApiToken(req) {
  const expected = process.env.LEADS_API_TOKEN;
  const header = req.headers.authorization || '';
  if (!expected || !header.startsWith('Bearer ')) return false;
  const a = Buffer.from(header.slice(7));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  res.setHeader('Cache-Control', 'no-store');
  if (!isAuthenticated(req) && !hasApiToken(req)) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const leads = await listLeads();
    if (req.query && req.query.format === 'csv') {
      const day = new Date().toISOString().slice(0, 10);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="genesis-leads-${day}.csv"`);
      return res.status(200).send('﻿' + toCsv(leads)); // BOM so Excel reads Urdu and other non-ASCII text correctly
    }
    return res.status(200).json({ leads });
  } catch (err) {
    console.error('Failed to list leads', err);
    return res.status(500).json({ error: 'Failed to load leads' });
  }
};
