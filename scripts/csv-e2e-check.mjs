import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TARGET_URL = process.env.CSV_E2E_URL || 'http://127.0.0.1:3099/csv-toolkit';
const CDP_PORT = 9229;

async function waitForCdp() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Timed out waiting for Chrome CDP');
}

function createCdpClient(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 0;
    const pending = new Map();
    ws.onopen = () =>
      resolve({
        call(method, params = {}) {
          const id = ++seq;
          ws.send(JSON.stringify({ id, method, params }));
          return new Promise((res, rej) => pending.set(id, { res, rej }));
        },
        close() {
          ws.close();
        },
      });
    ws.onmessage = (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      }
    };
    ws.onerror = (e) => reject(e);
  });
}

async function run() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'csv-e2e-chrome-'));
  const fixtureDir = fs.mkdtempSync(path.join(os.tmpdir(), 'csv-e2e-files-'));
  const csv1 = path.join(fixtureDir, 'test1.csv');
  const csv2 = path.join(fixtureDir, 'test2.csv');
  fs.writeFileSync(csv1, 'name,amount,id\nalice,-5,00123\nbob,42.5,98765\ncarol,10,54321\n', 'utf8');
  fs.writeFileSync(csv2, 'colA,colB\nfresh1,fresh2\n', 'utf8');

  const chrome = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--disable-gpu',
      TARGET_URL,
    ],
    { stdio: 'ignore' }
  );

  let client;
  try {
    const wsUrl = await waitForCdp();
    client = await createCdpClient(wsUrl);
    await client.call('Runtime.enable');
    await client.call('DOM.enable');
    await client.call('Page.enable');

    const evalJs = async (expression) => {
      const res = await client.call('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.text || 'Runtime.evaluate exception');
      }
      return res.result?.value;
    };

    // Wait for file input
    for (let i = 0; i < 40; i++) {
      const ready = await evalJs(`Boolean(document.querySelector('input[type="file"]'))`);
      if (ready) break;
      await new Promise((r) => setTimeout(r, 200));
    }

    // Intercept Blob downloads in browser so we can inspect exact exported JSON and CSV bytes
    await evalJs(`
      window.__capturedExports = [];
      const origCreate = URL.createObjectURL.bind(URL);
      URL.createObjectURL = (blob) => {
        blob.text().then((txt) => window.__capturedExports.push({ type: blob.type, text: txt }));
        return origCreate(blob);
      };
    `);

    // Upload csv1 via real DOM.setFileInputFiles
    const doc = await client.call('DOM.getDocument');
    const fileInput = await client.call('DOM.querySelector', {
      nodeId: doc.root.nodeId,
      selector: 'input[type="file"]',
    });
    await client.call('DOM.setFileInputFiles', {
      nodeId: fileInput.nodeId,
      files: [csv1],
    });

    // Wait for all 3 data rows to render (PapaParse worker: true)
    let statusText = '';
    for (let i = 0; i < 50; i++) {
      statusText = await evalJs(`document.body.innerText`);
      if (statusText.includes('Loaded 3 data rows')) break;
      await new Promise((r) => setTimeout(r, 150));
    }
    assert.ok(statusText.includes('Loaded 3 data rows'), `Expected 3 data rows, got: ${statusText}`);
    assert.ok(statusText.includes('alice') && statusText.includes('bob') && statusText.includes('carol'));

    // Filter for "alice" and verify header is preserved
    await evalJs(`(() => {
      const inp = document.querySelector('input[aria-label="Filter CSV rows"]');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(inp, 'alice');
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await new Promise((r) => setTimeout(r, 300));

    const tableHeader = await evalJs(`Array.from(document.querySelectorAll('thead th')).map(th => th.textContent).join(',')`);
    assert.equal(tableHeader, 'name,amount,id', 'Filtering must preserve original header');
    const bodyRows = await evalJs(`document.querySelectorAll('tbody tr').length`);
    assert.equal(bodyRows, 1, 'Filtering for alice must show 1 data row');

    // Click Export All JSON & Export CSV
    await evalJs(`
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Export All JSON')).click();
      Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Export CSV')).click();
    `);
    await new Promise((r) => setTimeout(r, 300));

    const exportsJson = await evalJs(`JSON.stringify(window.__capturedExports)`);
    const captured = JSON.parse(exportsJson);
    const jsonExport = captured.find((e) => e.type.includes('json'));
    const csvExport = captured.find((e) => e.type.includes('csv'));
    assert.ok(jsonExport, 'JSON export must be produced');
    assert.ok(csvExport, 'CSV export must be produced');

    const parsedJson = JSON.parse(jsonExport.text);
    assert.deepEqual(parsedJson, [{ name: 'alice', amount: -5, id: '00123' }]);
    assert.ok(csvExport.text.includes('name,amount,id'), 'CSV export must preserve header');
    assert.ok(csvExport.text.includes('alice,-5,00123'), 'CSV export must preserve -5 without apostrophe and 00123');

    // Upload second file and verify stale results from csv1 do not appear
    const fileInput2 = await client.call('DOM.querySelector', {
      nodeId: (await client.call('DOM.getDocument')).root.nodeId,
      selector: 'input[type="file"]',
    });
    await client.call('DOM.setFileInputFiles', {
      nodeId: fileInput2.nodeId,
      files: [csv2],
    });
    await evalJs(`(() => {
      const inp = document.querySelector('input[aria-label="Filter CSV rows"]');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(inp, '');
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    let body2 = '';
    for (let i = 0; i < 40; i++) {
      body2 = await evalJs(`document.body.innerText`);
      if (body2.includes('fresh1')) break;
      await new Promise((r) => setTimeout(r, 150));
    }
    assert.ok(body2.includes('fresh1') && body2.includes('fresh2'), 'Second upload must load');
    assert.ok(!body2.includes('alice') && !body2.includes('00123'), 'Stale first-file results must not remain');

    console.log('CSV BROWSER E2E INTEGRATION TEST PASSED (Chrome CDP, worker:true)');
  } finally {
    client?.close();
    chrome.kill('SIGKILL');
    await new Promise((r) => setTimeout(r, 300));
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(fixtureDir, { recursive: true, force: true }); } catch {}
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
