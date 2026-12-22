// CVEDB API Dashboard: backend proxy
// Keeps SHODAN_API_KEY server-side, serves the page, adds rate limiting and input validation
const path = require('path');
const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const SHODAN_API_KEY = process.env.SHODAN_API_KEY;
const COUNTRY = process.env.COUNTRY || 'KW';
const PAGE_ORIGIN = (process.env.PAGE_ORIGIN || '').replace(/\/$/, '');

if (!SHODAN_API_KEY) {
  console.error('✗ SHODAN_API_KEY missing in .env — exiting');
  process.exit(1);
}

// The page is served from here, so it needs no permission. A page opened from another address
// may read the answers only when that address is PAGE_ORIGIN.
app.use(express.static(path.join(__dirname, '..', 'docs')));
app.use(cors({ origin: PAGE_ORIGIN || false }));
app.use(express.json({ limit: '32kb' }));

// tiny in-memory rate limiter (per IP, 30 req / 60s)
const hits = new Map();
app.use((req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  const rec = hits.get(ip) || { n: 0, t: now };
  if (now - rec.t > 60_000) { rec.n = 0; rec.t = now; }
  rec.n++;
  hits.set(ip, rec);
  if (rec.n > 30) return res.status(429).json({ error: 'rate limit exceeded' });
  next();
});

// tiny in-memory cache (60s TTL)
const cache = new Map();
const cached = async (key, ttl, fn) => {
  const c = cache.get(key);
  if (c && Date.now() - c.t < ttl) return c.v;
  const v = await fn();
  cache.set(key, { v, t: Date.now() });
  return v;
};

app.get('/api/health', (_req, res) => res.json({ ok: true, version: '2.1.0', country: COUNTRY }));

app.get('/api/iot-devices', async (_req, res) => {
  try {
    const data = await cached('devices', 60_000, async () => {
      const r = await axios.get('https://api.shodan.io/shodan/host/search', {
        params: { key: SHODAN_API_KEY, query: `country:${COUNTRY}` },
        timeout: 15_000,
      });
      return r.data;
    });
    res.json(data);
  } catch (err) {
    console.error('iot-devices error:', err.message);
    res.status(502).json({ error: 'upstream fetch failed', detail: err.message });
  }
});

// strict CVE ID validation to prevent SSRF / path injection
const CVE_RX = /^CVE-\d{4}-\d{4,7}$/i;
app.get('/api/cve/:cve_id', async (req, res) => {
  const id = req.params.cve_id.toUpperCase();
  if (!CVE_RX.test(id)) return res.status(400).json({ error: 'invalid CVE id format' });
  try {
    const data = await cached(`cve:${id}`, 600_000, async () => {
      // CVEDB asks for no key: https://cvedb.shodan.io
      const r = await axios.get(`https://cvedb.shodan.io/cve/${id}`, { timeout: 15_000 });
      return r.data;
    });
    res.json(data);
  } catch (err) {
    if (err.response && err.response.status === 404) return res.status(404).json({ error: 'not in CVEDB' });
    console.error('cve lookup error:', err.message);
    res.status(502).json({ error: 'upstream fetch failed', detail: err.message });
  }
});

app.listen(PORT, () => console.log(`✓ CVEDB backend v2 listening on :${PORT} (country:${COUNTRY})`));
