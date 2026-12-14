/* global process, fetch, WebSocket, URL */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import test from 'node:test';

const siteUrl = process.env.PUBLIC_SITE_URL ?? 'http://localhost:5176';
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
      const waitForHeader = async () => {
        const deadline = Date.now() + 12000;
        while (Date.now() < deadline) {
          if (
            await evaluate(
              "Boolean(document.querySelector('.header-navigation .header-enquire'))",
            )
          )
            return;
          await delay(100);
        }
        throw new Error('Header did not render');
      };
      const waitForPath = async (path) => {
        const deadline = Date.now() + 12000;
        while (Date.now() < deadline) {
          if (
            await evaluate(`location.pathname === ${JSON.stringify(path)} &&
              (location.pathname !== '/work' ||
                document.querySelector('.nav-link[aria-current="page"]')?.textContent.trim() === 'Our Work')`)
          )
            return;
          await delay(100);
        }
        throw new Error(`Timed out waiting for route ${path}`);
      };
      const snapshot = () =>
        evaluate(`(() => {
          const nav = document.querySelector('.header-navigation');
          const enquire = nav.querySelector('.header-enquire');
          const label = enquire.querySelector('.header-enquire-label');
          const arrow = enquire.querySelector('.header-enquire-arrow');
          const rect = (element) => {
            const { x, y, width, height } = element.getBoundingClientRect();
            return [x, y, width, height];
          };
          const navStyle = getComputedStyle(nav);
          const underline = getComputedStyle(label, '::after');
          const arrowTransform = new DOMMatrixReadOnly(getComputedStyle(arrow).transform);
          return {
            path: location.pathname,
            navRect: rect(nav),
            navOverflowX: navStyle.overflowX,
            navOverflowY: navStyle.overflowY,
            navScroll: [nav.scrollWidth, nav.clientWidth, nav.scrollHeight, nav.clientHeight],
            links: [...nav.children].map((link) => ({
              label: link.textContent.trim(),
              rect: rect(link),
              color: getComputedStyle(link).color,
              background: getComputedStyle(link).backgroundColor,
              shadow: getComputedStyle(link).boxShadow,
              underline: link.querySelector('.header-enquire-label')
                ? getComputedStyle(link.querySelector('.header-enquire-label'), '::after').backgroundColor
                : null,
            })),
            enquire: {
              rect: rect(enquire),
              labelRect: rect(label),
              arrowRect: rect(arrow),
              underlineWidth: Number.parseFloat(underline.width),
              underlinePosition: underline.position,
              underlineColor: underline.backgroundColor,
              arrowTranslation: [arrowTransform.m41, arrowTransform.m42],
              background: getComputedStyle(enquire).backgroundColor,
              border: getComputedStyle(enquire).borderStyle,
              radius: getComputedStyle(enquire).borderRadius,
              shadow: getComputedStyle(enquire).boxShadow,
              outline: getComputedStyle(enquire).outlineStyle,
              outlineWidth: getComputedStyle(enquire).outlineWidth,
            },
            menuOpen: nav.classList.contains('is-open'),
          };
        })()`);

      await waitForHeader();
      await evaluate('document.fonts.ready.then(() => true)');
      const initial = await snapshot();
      assert.equal(initial.navOverflowX, 'visible');
      assert.equal(initial.navOverflowY, 'visible');
      assert.equal(initial.enquire.border, 'solid');
      assert.equal(initial.enquire.radius, '999px');
      assert.equal(initial.enquire.shadow, 'none');
      assert.ok(
        Math.abs(
          initial.enquire.underlineWidth - initial.enquire.labelRect[2],
        ) < 1.5,
      );
      assert.equal(initial.enquire.underlinePosition, 'absolute');
      assert.ok(
        initial.enquire.arrowRect[2] > 0,
        'arrow reserves inline space beside the label',
      );

      for (const linkIndex of [0, 1, 2, 1, 0, 2]) {
        const point = await evaluate(`(() => {
          const r = document.querySelector('.header-navigation').children[${linkIndex}].getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        })()`);
        await cdp.send(
          'Input.dispatchMouseEvent',
          { type: 'mouseMoved', ...point },
          sessionId,
        );
        await delay(220);
        const hovered = await snapshot();
        assert.deepEqual(
          hovered.navRect,
          initial.navRect,
          'nav bounds stay fixed on hover',
        );
        assert.deepEqual(
          hovered.links.map((link) => link.rect),
          initial.links.map((link) => link.rect),
        );
        assert.equal(
          hovered.navOverflowX,
          'visible',
          'hover must not expose a horizontal scrollbar',
        );
        assert.equal(
          hovered.navOverflowY,
          'visible',
          'desktop navigation is not a scroll container',
        );
        assert.ok(Math.abs(hovered.enquire.arrowTranslation[0]) <= 2);
        assert.ok(Math.abs(hovered.enquire.arrowTranslation[1]) <= 2);
        if (linkIndex === 2) {
          assert.deepEqual(hovered.enquire.arrowTranslation, [2, -1]);
          assert.notEqual(
            hovered.enquire.underlineColor,
            initial.enquire.underlineColor,
          );
        }
        const emptyPoint = await evaluate(`(() => {
          const r = document.querySelector('.site-header').getBoundingClientRect();
          return { x: r.x + 40, y: r.y + r.height / 2 };
        })()`);
        await cdp.send(
          'Input.dispatchMouseEvent',
          { type: 'mouseMoved', ...emptyPoint },
          sessionId,
        );
        const betweenLinks = await snapshot();
        assert.deepEqual(betweenLinks.navRect, initial.navRect);
        assert.deepEqual(
          betweenLinks.links.map((link) => link.rect),
          initial.links.map((link) => link.rect),
        );
      }

      const emptyHeaderPoint = await evaluate(`(() => {
        const r = document.querySelector('.site-header').getBoundingClientRect();
        return { x: r.x + 40, y: r.y + r.height / 2 };
      })()`);
      await cdp.send(
        'Input.dispatchMouseEvent',
        { type: 'mouseMoved', ...emptyHeaderPoint },
        sessionId,
      );
      await delay(220);
      const outside = await snapshot();
      assert.deepEqual(outside.navRect, initial.navRect);

      const activateLink = async (linkIndex) => {
        const point = await evaluate(`(() => {
          const r = document.querySelector('.header-navigation').children[${linkIndex}].getBoundingClientRect();
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        })()`);
        await cdp.send(
          'Input.dispatchMouseEvent',
          { type: 'mouseMoved', ...point },
          sessionId,
        );
        await cdp.send(
          'Input.dispatchMouseEvent',
          { type: 'mousePressed', ...point, button: 'left', clickCount: 1 },
          sessionId,
        );
        await cdp.send(
          'Input.dispatchMouseEvent',
          { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 },
          sessionId,
        );
      };
      await activateLink(0);
      await waitForPath('/work');
      assert.equal(
        await evaluate(
          "document.querySelector('.nav-link[aria-current=page]')?.textContent.trim()",
        ),
        'Our Work',
      );
      await activateLink(1);
      const aboutDeadline = Date.now() + 5000;
      while (
        Date.now() < aboutDeadline &&
        !(await evaluate('location.hash === "#about"'))
      )
        await delay(100);
      assert.equal(await evaluate('location.hash'), '#about');
      const blankHeaderPoint = await evaluate(`(() => {
        const r = document.querySelector('.site-header').getBoundingClientRect();
        return { x: r.x + 20, y: r.y + r.height / 2 };
      })()`);
      await cdp.send(
        'Input.dispatchMouseEvent',
        { type: 'mouseMoved', ...blankHeaderPoint },
        sessionId,
      );
      const afterVisitedWorkAndAbout = await snapshot();
      assert.deepEqual(
        afterVisitedWorkAndAbout.links.map((link) => [
          link.background,
          link.shadow,
          link.underline,
        ]),
        initial.links.map((link) => [
          link.background,
          link.shadow,
          link.underline,
        ]),
        'visited links keep their neutral surfaces and decorations',
      );

      await cdp.send(
        'Runtime.evaluate',
        {
          expression: 'document.body.focus()',
        },
        sessionId,
      );
      for (let step = 0; step < 8; step += 1) {
        await cdp.send(
          'Input.dispatchKeyEvent',
          {
            type: 'keyDown',
            key: 'Tab',
            code: 'Tab',
            windowsVirtualKeyCode: 9,
          },
          sessionId,
        );
        await cdp.send(
          'Input.dispatchKeyEvent',
          { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 },
          sessionId,
        );
        if (await evaluate("document.activeElement.matches('.header-enquire')"))
          break;
      }
      const focused = await snapshot();
      assert.ok(
        await evaluate(
          "document.activeElement.matches('.header-enquire:focus-visible')",
        ),
      );
      assert.notEqual(focused.enquire.outline, 'none');
      assert.equal(focused.enquire.rect[2], initial.enquire.rect[2]);
      await cdp.send(
        'Input.dispatchKeyEvent',
        {
          type: 'keyDown',
          key: 'Enter',
          code: 'Enter',
          windowsVirtualKeyCode: 13,
        },
        sessionId,
      );
      await cdp.send(
        'Input.dispatchKeyEvent',
        {
          type: 'keyUp',
          key: 'Enter',
          code: 'Enter',
          windowsVirtualKeyCode: 13,
        },
        sessionId,
      );
      await delay(100);
      assert.equal(await evaluate('location.pathname'), '/enquiry');
      assert.equal(
        await evaluate(
          "document.querySelector('.header-enquire').getAttribute('aria-current')",
        ),
        'page',
      );

      await cdp.send('Page.navigate', { url: `${siteOrigin}/work` }, sessionId);
      await waitForPath('/work');
      await waitForHeader();
      assert.equal(
        await evaluate(
          "document.querySelector('.nav-link[aria-current=page]')?.textContent.trim()",
        ),
        'Our Work',
      );
      const visitedEnquire = await snapshot();
      assert.deepEqual(
        [
          visitedEnquire.links[2].color,
          visitedEnquire.links[2].background,
          visitedEnquire.links[2].shadow,
        ],
        [
          initial.links[2].color,
          initial.links[2].background,
          initial.links[2].shadow,
        ],
        'a visited but inactive Enquire link keeps its default appearance',
      );
      const workRect = await evaluate(
        "document.querySelector('.header-navigation').getBoundingClientRect().toJSON()",
      );
      await cdp.send(
        'Input.dispatchMouseEvent',
        { type: 'mouseMoved', x: 24, y: 24 },
        sessionId,
      );
      assert.deepEqual(
        await evaluate(
          "(()=>{const r=document.querySelector('.header-navigation').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()",
        ),
        [workRect.x, workRect.y, workRect.width, workRect.height],
      );
      await evaluate('window.scrollTo(0, 80)');
      await delay(250);
      assert.equal(
        await evaluate(
          "document.querySelector('.site-header').classList.contains('is-scrolled')",
        ),
        true,
      );
      await cdp.send(
        'Input.dispatchMouseEvent',
        { type: 'mouseMoved', x: 24, y: 24 },
        sessionId,
      );
      assert.equal((await snapshot()).navOverflowX, 'visible');
      await cdp.send('Page.reload', {}, sessionId);
      await waitForPath('/work');
      await waitForHeader();
      assert.equal((await snapshot()).navOverflowY, 'visible');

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
      await cdp.send(
        'Page.navigate',
        { url: `${siteOrigin}/enquiry` },
        sessionId,
      );
      await waitForPath('/enquiry');
      await waitForHeader();
      assert.equal(
        await evaluate(
          "getComputedStyle(document.querySelector('.mobile-menu-toggle')).display",
        ),
        'flex',
      );
      await evaluate(`new Promise((resolve) => {
        document.querySelector('.mobile-menu-toggle').click();
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      })`);
      const mobile = await snapshot();
      assert.equal(mobile.menuOpen, true);
      assert.equal(mobile.navOverflowX, 'hidden');
      assert.equal(mobile.navOverflowY, 'auto');
      assert.equal(mobile.enquire.border, 'solid');
      assert.ok(mobile.enquire.rect[3] >= 44);
      assert.ok(mobile.enquire.labelRect[0] > mobile.enquire.rect[0]);
      assert.ok(
        mobile.enquire.rect[2] < 140,
        'mobile Enquire remains a compact action',
      );

      await cdp.send(
        'Emulation.setEmulatedMedia',
        {
          features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
        },
        sessionId,
      );
      assert.equal(
        await evaluate(
          "getComputedStyle(document.querySelector('.header-enquire-arrow')).transitionDuration",
        ),
        '0s',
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
