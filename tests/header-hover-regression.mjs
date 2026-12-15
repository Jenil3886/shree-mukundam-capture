/* global process, fetch, WebSocket, URL */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import test from 'node:test';

const siteUrl = process.env.PUBLIC_SITE_URL ?? 'http://localhost:5175';
const chromeCandidates = [
  process.env.CHROME_BIN,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const chromePath = chromeCandidates.find(existsSync);

async function waitForHttp(url) {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Vite is still starting.
    }
    await delay(100);
  }
  throw new Error('Timed out waiting for the Vite regression server');
}

async function waitForChromeSocket(chrome) {
  let output = '';
  chrome.stdout.on('data', (chunk) => (output += chunk.toString()));
  chrome.stderr.on('data', (chunk) => (output += chunk.toString()));
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    const match = output.match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (match) return match[1];
    if (chrome.exitCode !== null)
      throw new Error('Chrome exited before opening DevTools');
    await delay(100);
  }
  throw new Error('Timed out waiting for Chrome DevTools');
}

function createCdpClient(webSocketUrl) {
  const socket = new WebSocket(webSocketUrl);
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return;
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  });
  const ready = new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener('open', resolveOpen, { once: true });
    socket.addEventListener('error', rejectOpen, { once: true });
  });

  return {
    ready,
    send(method, params = {}, sessionId) {
      const id = ++nextId;
      const response = new Promise((resolveResponse, rejectResponse) =>
        pending.set(id, { resolve: resolveResponse, reject: rejectResponse }),
      );
      socket.send(
        JSON.stringify({ id, method, params, ...(sessionId && { sessionId }) }),
      );
      return response;
    },
    close() {
      socket.close();
    },
  };
}

test(
  'header hover sequence never reveals a navigation scrollbar or shifts the links',
  {
    skip:
      !chromePath &&
      'Install Chrome or set CHROME_BIN to run the browser regression',
    timeout: 45000,
  },
  async () => {
    const profile = mkdtempSync(join(tmpdir(), 'shree-header-hover-'));
    let chrome;
    let cdp;

    try {
      await waitForHttp(siteUrl);
      chrome = spawn(
        chromePath,
        [
          '--headless=new',
          '--no-sandbox',
          '--disable-gpu',
          '--no-first-run',
          '--no-default-browser-check',
          '--remote-debugging-port=0',
          `--user-data-dir=${profile}`,
          'about:blank',
        ],
        { stdio: ['ignore', 'pipe', 'pipe'] },
      );
      const browserSocket = await waitForChromeSocket(chrome);
      cdp = createCdpClient(browserSocket);
      await cdp.ready;
      const { targetId } = await cdp.send('Target.createTarget', {
        url: 'about:blank',
      });
      const { sessionId } = await cdp.send('Target.attachToTarget', {
        targetId,
        flatten: true,
      });
      await cdp.send('Page.enable', {}, sessionId);
      await cdp.send('Runtime.enable', {}, sessionId);
      const siteOrigin = new URL(siteUrl).origin;
      await cdp.send(
        'Emulation.setDeviceMetricsOverride',
        {
          width: 1440,
          height: 900,
          deviceScaleFactor: 1,
          mobile: false,
        },
        sessionId,
      );
      await cdp.send('Page.navigate', { url: `${siteOrigin}/` }, sessionId);

      const evaluate = async (expression) => {
        const { result, exceptionDetails } = await cdp.send(
          'Runtime.evaluate',
          { expression, returnByValue: true, awaitPromise: true },
          sessionId,
        );
        if (exceptionDetails) throw new Error(exceptionDetails.text);
        return result.value;
      };
      async function waitFor(condition, description) {
        const deadline = Date.now() + 8000;
        while (Date.now() < deadline) {
          if (await evaluate(condition)) return;
          await delay(80);
        }
        throw new Error('Timed out waiting for ' + description);
      }

      const snapshot = () =>
        evaluate(`(() => {
        const groups = [...document.querySelectorAll('.site-header nav')]
          .filter((group) => group.getClientRects().length);
        const rect = (element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          return [x, y, width, height];
        };
        return groups.map((group) => ({
          rect: rect(group),
          overflow: [getComputedStyle(group).overflowX, getComputedStyle(group).overflowY],
          scroll: [group.scrollWidth, group.clientWidth, group.scrollHeight, group.clientHeight],
          links: [...group.querySelectorAll('a')].filter((link) => link.getClientRects().length)
            .map((link) => ({ label: link.textContent.trim(), rect: rect(link) })),
        }));
      })()`);

      async function move(x, y) {
        await cdp.send(
          'Input.dispatchMouseEvent',
          { type: 'mouseMoved', x, y },
          sessionId,
        );
      }

      async function key(name, code) {
        for (const type of ['keyDown', 'keyUp']) {
          await cdp.send(
            'Input.dispatchKeyEvent',
            {
              type,
              key: name,
              code: name,
              windowsVirtualKeyCode: code,
            },
            sessionId,
          );
        }
      }

      await waitFor(
        'Boolean(document.querySelector(\'.site-header a[href="/enquiry"]\'))',
        'desktop navigation',
      );
      await evaluate('document.fonts.ready.then(() => true)');
      const desktop = await snapshot();
      const names = desktop.map((group) =>
        group.links.map((link) => link.label),
      );
      assert.deepEqual(names, [
        ['Home', 'Portfolio'],
        ['About', 'Stories', 'Contact'],
      ]);
      for (const group of desktop) {
        assert.deepEqual(group.overflow, ['visible', 'visible']);
        assert.ok(group.scroll[0] <= group.scroll[1] + 1);
        assert.ok(group.scroll[2] <= group.scroll[3] + 1);
      }
      const links = desktop.flatMap((group) => group.links);
      for (const index of [1, 4, 2, 3, 0, 4]) {
        const [x, y, width, height] = links[index].rect;
        await move(x + width / 2, y + height / 2);
        await waitFor(
          `document.querySelector('.site-header nav a:hover')?.textContent.trim() === ${JSON.stringify(links[index].label)}`,
          links[index].label + ' hover',
        );
        assert.deepEqual(
          await snapshot(),
          desktop,
          'Hover must leave navigation bounds and overflow unchanged',
        );
      }

      const [x, y, width, height] = links[1].rect;
      await move(x + width / 2, y + height / 2);
      for (const type of ['mousePressed', 'mouseReleased']) {
        await cdp.send(
          'Input.dispatchMouseEvent',
          {
            type,
            x: x + width / 2,
            y: y + height / 2,
            button: 'left',
            clickCount: 1,
          },
          sessionId,
        );
      }
      await waitFor(
        "location.pathname === '/work' && document.querySelector('.site-header a[aria-current=page]')?.textContent.trim() === 'Portfolio'",
        'active Portfolio route',
      );
      await cdp.send('Page.reload', {}, sessionId);
      await waitFor(
        "document.querySelector('.site-header a[aria-current=page]')?.textContent.trim() === 'Portfolio'",
        'Portfolio navigation after reload',
      );
      await evaluate('document.fonts.ready.then(() => true)');
      for (let step = 0; step < 9; step += 1) {
        await key('Tab', 9);
        if (
          await evaluate(
            'document.activeElement.matches(\'.site-header a[href="/enquiry"]\')',
          )
        )
          break;
      }
      assert.ok(
        await evaluate(
          'document.activeElement.matches(\'.site-header a[href="/enquiry"]:focus-visible\')',
        ),
      );
      assert.notEqual(
        await evaluate('getComputedStyle(document.activeElement).outlineStyle'),
        'none',
      );
      await key('Enter', 13);
      await waitFor(
        "location.pathname === '/enquiry' && document.querySelector('.site-header a[aria-current=page]')?.textContent.trim() === 'Contact'",
        'keyboard navigation to Contact',
      );

      await cdp.send(
        'Emulation.setDeviceMetricsOverride',
        {
          width: 390,
          height: 844,
          deviceScaleFactor: 1,
          mobile: true,
        },
        sessionId,
      );
      await cdp.send('Page.navigate', { url: `${siteOrigin}/` }, sessionId);
      await waitFor(
        "location.pathname === '/' && document.querySelector('.mobile-menu-toggle')?.getClientRects().length > 0",
        'mobile menu button',
      );
      assert.deepEqual(await snapshot(), [], 'The menu starts closed');
      const menuPoint = await evaluate(`(() => {
        const { x, y, width, height } = document.querySelector('.mobile-menu-toggle').getBoundingClientRect();
        return { x: x + width / 2, y: y + height / 2 };
      })()`);
      await cdp.send(
        'Input.dispatchTouchEvent',
        {
          type: 'touchStart',
          touchPoints: [menuPoint],
        },
        sessionId,
      );
      await cdp.send(
        'Input.dispatchTouchEvent',
        {
          type: 'touchEnd',
          touchPoints: [],
        },
        sessionId,
      );
      await waitFor(
        "document.querySelector('.mobile-menu-toggle').getAttribute('aria-expanded') === 'true'",
        'expanded navigation',
      );
      const [mobile] = await snapshot();
      assert.deepEqual(
        mobile.links.map((link) => link.label),
        ['Home', 'Portfolio', 'About', 'Stories', 'Contact'],
      );
      assert.ok(mobile.links.every(({ rect }) => rect[3] >= 44));
      assert.ok(
        await evaluate(
          'document.documentElement.scrollWidth === document.documentElement.clientWidth',
        ),
      );
      await evaluate("document.querySelector('.mobile-menu-toggle').focus()");
      await key('Tab', 9);
      await key('Tab', 9);
      assert.ok(
        await evaluate(
          "document.activeElement.matches('#public-navigation a')",
        ),
      );
      await key('Escape', 27);
      await waitFor(
        "document.querySelector('.mobile-menu-toggle').getAttribute('aria-expanded') === 'false' && document.activeElement.matches('.mobile-menu-toggle')",
        'closed menu with focus returned',
      );

      await cdp.send(
        'Emulation.setEmulatedMedia',
        {
          features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
        },
        sessionId,
      );
      assert.ok(
        await evaluate(
          "getComputedStyle(document.querySelector('.nav-link')).transitionDuration.split(',').every((duration) => Number.parseFloat(duration) <= 0.001)",
        ),
      );
    } finally {
      if (cdp) cdp.close();
      if (chrome && chrome.exitCode === null) {
        chrome.kill('SIGTERM');
        await Promise.race([once(chrome, 'exit'), delay(3000)]);
      }
      rmSync(profile, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 100,
      });
    }
  },
);
