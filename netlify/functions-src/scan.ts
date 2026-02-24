/**
 * Netlify Function: POST /api/scan
 * Bundled with agent at build time (see package.json build:netlify).
 */
import type { Handler } from '@netlify/functions';
import { runContentScan, exampleBlocklistEnHe } from '../../src/safety-agent/index.js';

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const text = typeof body.text === 'string' ? body.text : '';
    const result = runContentScan(text, { blocklist: exampleBlocklistEnHe });
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: String(err) }),
    };
  }
};
