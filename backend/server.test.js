// Starts the backend with a stand-in for Shodan, so nothing leaves the machine. Run with: npm test
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const net = require('node:net');
const axios = require('axios');
console.log = console.error = () => {};   // the lines the backend prints

const RECORD = {
  cve_id: 'CVE-2021-36260', summary: 'A command injection in the web server of some cameras.', cvss: 9.8, cvss_version: 3,
  epss: 0.94, kev: true, references: ['https://example.com/advisory'],
};
const asked = [];
axios.get = async (url, options = {}) => {
  asked.push({ url, key: (options.params || {}).key });
  if (url === 'https://api.shodan.io/shodan/host/search') return { data: { total: 1, matches: [{ ip_str: '192.0.2.14', port: 80 }] } };
  if (url === 'https://cvedb.shodan.io/cve/CVE-2021-36260') return { data: RECORD };
  throw Object.assign(new Error('Request failed with status code 404'), { response: { status: 404 } });
};

const freePort = () => new Promise((done) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => done(port)); }); });
const servers = [];
const { createServer } = http;
http.createServer = (...a) => { const s = createServer(...a); servers.push(s); return s; };
test.after(() => servers.forEach((s) => { s.close(); s.closeAllConnections(); }));

async function start(PAGE_ORIGIN) {
  const PORT = String(await freePort());
  Object.assign(process.env, { SHODAN_API_KEY: 'test-key', PORT, COUNTRY: 'KW', PAGE_ORIGIN });
  delete require.cache[require.resolve('./server.js')];
  require('./server.js');
  const base = `http://127.0.0.1:${PORT}`;
  for (let i = 0; i < 50; i++) { try { await fetch(`${base}/api/health`); break; } catch { await new Promise((r) => setTimeout(r, 40)); } }
  return base;
}
const allowed = async (url, origin) => (await fetch(url, { headers: { origin } })).headers.get('access-control-allow-origin');

test('the backend', async (t) => {
  const base = await start('');

  await t.test('serves the page itself', async () => {
    assert.match(await (await fetch(`${base}/`)).text(), /<title>CVEDB API Dashboard/);
  });
  await t.test('asks CVEDB for a CVE, without the key', async () => {
    const r = await fetch(`${base}/api/cve/cve-2021-36260`);
    assert.deepStrictEqual(await r.json(), RECORD);
    assert.deepStrictEqual(asked.at(-1), { url: 'https://cvedb.shodan.io/cve/CVE-2021-36260', key: undefined });
  });
  await t.test('says when CVEDB has no record, and refuses what is not a CVE number', async () => {
    assert.strictEqual((await fetch(`${base}/api/cve/CVE-2021-0001`)).status, 404);
    assert.strictEqual((await fetch(`${base}/api/cve/CVE-1`)).status, 400);
  });
  await t.test('says why Shodan gave nothing', async () => {
    const real = axios.get;
    const base2 = await start('');
    for (const [fault, words] of [[{ response: { status: 401 } }, /refused the key/], [{ response: { status: 500 } }, /\(500\)/], [{ code: 'ECONNABORTED' }, /15 seconds/], [{}, /could not reach/]]) {
      axios.get = async () => { throw Object.assign(new Error('stand-in'), fault); };
      const r = await fetch(`${base2}/api/iot-devices`);
      assert.strictEqual(r.status, 502);
      assert.match((await r.json()).error, words);
    }
    axios.get = real;
  });
  await t.test('lets no page of another address read the answers', async () => {
    assert.strictEqual(await allowed(`${base}/api/iot-devices`, 'https://other.example'), null);
    assert.strictEqual(asked.at(-1).key, 'test-key');
  });
  await t.test('lets the page at PAGE_ORIGIN read them, and only that one', async () => {
    const own = await start('https://page.example/');
    assert.strictEqual(await allowed(`${own}/api/iot-devices`, 'https://page.example'), 'https://page.example');
    assert.notStrictEqual(await allowed(`${own}/api/iot-devices`, 'https://other.example'), 'https://other.example');
  });
});
