/* global process, fetch, WebSocket, URL */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { Buffer } from 'node:buffer';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import test from 'node:test';
import { createServer, preview } from 'vite';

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

function createCdpClient(webSocketUrl, onEvent) {
  const socket = new WebSocket(webSocketUrl);
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) {
      onEvent(message);
      return;
    }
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
  'desktop header remains stable and mobile navigation is responsive and accessible',
  {
    skip:
      !chromePath &&
      'Install Chrome or set CHROME_BIN to run the browser regression',
    timeout: 120000,
  },
  async () => {
    const profile = mkdtempSync(join(tmpdir(), 'shree-header-hover-'));
    let chrome;
    let cdp;
    let server;
    let siteUrl = process.env.PUBLIC_SITE_URL;

    try {
      if (!siteUrl) {
        server = await preview({
          configFile: false,
          preview: { host: '127.0.0.1', port: 0 },
        });
        siteUrl = 'http://127.0.0.1:' + server.httpServer.address().port;
      }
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
      const browserErrors = [];
      cdp = createCdpClient(browserSocket, ({ method, params }) => {
        if (method === 'Runtime.exceptionThrown')
          browserErrors.push(
            params.exceptionDetails.exception?.description ??
              params.exceptionDetails.text,
          );
        if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
          for (const argument of params.args) {
            const message = argument.description ?? argument.value;
            if (
              typeof message === 'string' &&
              /hydration|Minified React error|called use\(\) to suspend/i.test(
                message,
              )
            )
              browserErrors.push(message);
          }
        }
      });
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
      await cdp.send('Network.enable', {}, sessionId);
      await cdp.send(
        'Network.setBlockedURLs',
        {
          urls: ['*shree-capture-api.onrender.com/api/*'],
        },
        sessionId,
      );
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
      async function waitFor(condition, description, timeout = 8000) {
        const deadline = Date.now() + timeout;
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
      const captureHeader = async (width) => {
        if (!process.env.PUBLIC_TEST_ARTIFACTS) return;
        const { data } = await cdp.send(
          'Page.captureScreenshot',
          { format: 'png', clip: { x: 0, y: 0, width, height: 175, scale: 1 } },
          sessionId,
        );
        writeFileSync(
          join(process.env.PUBLIC_TEST_ARTIFACTS, `header-${width}.png`),
          Buffer.from(data, 'base64'),
        );
      };
      for (const width of [768, 1280, 1440, 1638, 1920]) {
        await cdp.send(
          'Emulation.setDeviceMetricsOverride',
          { width, height: 900, deviceScaleFactor: 1, mobile: false },
          sessionId,
        );
        const layout = await evaluate(`(() => {
          const row = document.querySelector('.header-container').getBoundingClientRect();
          const brand = document.querySelector('.brand-link').getBoundingClientRect();
          const links = [...document.querySelectorAll('.header-navigation a')];
          const positions = links.map(link => link.getBoundingClientRect());
          return {
            rowWidth: row.width,
            available: document.documentElement.clientWidth,
            headerHeight: row.height,
            logoWidth: brand.width,
            centerOffset: brand.left + brand.width / 2 - document.documentElement.clientWidth / 2,
            overlaps: positions.some((rect, i) => (i > 0 && positions[i - 1].right > rect.left) || (rect.left < brand.right && rect.right > brand.left)),
            textSize: parseFloat(getComputedStyle(links[0]).fontSize),
            centeredVertically: positions.every(rect => Math.abs(rect.top + rect.height / 2 - brand.top - brand.height / 2) < 1),
            fontLoaded: [...document.fonts].some(font => font.family.includes('Tenor Sans') && font.status === 'loaded'),
          };
        })()`);
        assert.ok(
          Math.abs(layout.rowWidth - Math.min(1040, layout.available - 48)) < 1,
          `Header width at ${width}`,
        );
        assert.ok(
          Math.abs(layout.centerOffset) < 1,
          `Centered wordmark at ${width}`,
        );
        assert.ok(
          !layout.overlaps && layout.centeredVertically,
          `Aligned navigation at ${width}`,
        );
        assert.ok(layout.fontLoaded, `Tenor Sans loaded at ${width}`);
        assert.ok(layout.textSize === (width === 768 ? 14 : 18));
        assert.equal(layout.headerHeight, 66);
        assert.equal(layout.logoWidth, 120);
        await captureHeader(width);
      }
      await cdp.send(
        'Emulation.setDeviceMetricsOverride',
        { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false },
        sessionId,
      );
      const desktop = await snapshot();
      const names = desktop.map((group) =>
        group.links.map((link) => link.label),
      );
      assert.deepEqual(names, [
        ['Home', 'Portfolio', 'About'],
        ['Stories', 'Packages', 'Contact'],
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
      await waitFor(
        `document.title.includes("Photography Portfolio") && document.querySelector('link[rel="canonical"]')?.href.endsWith("/work")`,
        'portfolio metadata updates after client navigation',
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

      const tap = async (selector, insetX = 0.5, insetY = 0.5) => {
        if (selector === '.mobile-menu-toggle') {
          await evaluate(
            "Promise.allSettled(document.querySelector('#public-navigation').getAnimations().map(animation => animation.finished)).then(() => true)",
          );
        }
        const point = await evaluate(`(() => {
          const { x, y, width, height } = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
          return { x: x + width * ${insetX}, y: y + height * ${insetY} };
        })()`);
        await cdp.send(
          'Input.dispatchTouchEvent',
          { type: 'touchStart', touchPoints: [point] },
          sessionId,
        );
        await cdp.send(
          'Input.dispatchTouchEvent',
          { type: 'touchEnd', touchPoints: [] },
          sessionId,
        );
      };
      const opened =
        "document.querySelector('#public-navigation')?.matches(':modal')";
      const closed = '!(' + opened + ')';
      const capture = async (width) => {
        if (!process.env.PUBLIC_TEST_ARTIFACTS) return;
        await evaluate(
          "Promise.all(document.querySelector('#public-navigation').getAnimations().map(animation => animation.finished))",
        );
        const { data } = await cdp.send(
          'Page.captureScreenshot',
          { format: 'png' },
          sessionId,
        );
        writeFileSync(
          join(process.env.PUBLIC_TEST_ARTIFACTS, `mobile-menu-${width}.png`),
          Buffer.from(data, 'base64'),
        );
      };

      for (const [width, height] of [
        [320, 568],
        [375, 667],
        [390, 844],
        [430, 932],
      ]) {
        await cdp.send(
          'Emulation.setDeviceMetricsOverride',
          {
            width,
            height,
            deviceScaleFactor: 1,
            mobile: true,
          },
          sessionId,
        );
        await cdp.send('Page.navigate', { url: `${siteOrigin}/` }, sessionId);
        await waitFor(
          "location.pathname === '/' && document.readyState === 'complete' && document.querySelector('.mobile-menu-toggle')?.getClientRects().length > 0",
          'mobile menu button',
        );
        assert.deepEqual(
          await snapshot(),
          [],
          'Desktop links stay hidden on mobile',
        );
        assert.ok(
          await evaluate(
            "document.querySelector('.brand-link').getBoundingClientRect().right < document.querySelector('.mobile-menu-toggle').getBoundingClientRect().left",
          ),
        );
        await evaluate('window.scrollTo({ top: 210, behavior: "instant" })');
        await waitFor('scrollY > 0', 'scrollable mobile page');
        if (width === 390) {
          await evaluate("window.scrollTo({ top: 0, behavior: 'instant' })");
          await captureHeader(width);
          await evaluate("window.scrollTo({ top: 210, behavior: 'instant' })");
        }
        const scrollBefore = await evaluate('scrollY');
        await tap('.mobile-menu-toggle');
        await waitFor(opened, 'full-screen modal');
        const layout = await evaluate(`(() => {
          const menu = document.querySelector('#public-navigation');
          const bounds = menu.getBoundingClientRect();
          const links = [...menu.querySelectorAll('nav a')].map(link => {
            const { x, width, height, top, bottom } = link.getBoundingClientRect();
            return { label: link.textContent.trim(), center: x + width / 2, height, top, bottom };
          });
          return { viewport: [bounds.x, bounds.y, bounds.width, bounds.height],
            links, active: menu.querySelector('[aria-current]')?.textContent.trim(),
            noOverflow: document.documentElement.scrollWidth === document.documentElement.clientWidth,
          };
        })()`);
        assert.deepEqual(layout.viewport, [0, 0, width, height]);
        assert.deepEqual(
          layout.links.map((link) => link.label),
          ['Home', 'Portfolio', 'About', 'Stories', 'Packages', 'Contact'],
        );
        assert.ok(
          layout.links.every(
            (link) =>
              link.height >= 44 && Math.abs(link.center - width / 2) < 1,
          ),
        );
        assert.ok(
          Math.abs(
            (layout.links[0].top + layout.links.at(-1).bottom) / 2 - height / 2,
          ) < 1,
        );
        assert.equal(layout.active, 'Home');
        assert.ok(layout.noOverflow);
        assert.ok(
          await evaluate(
            "document.activeElement.matches('.mobile-menu-close')",
          ),
        );
        assert.ok(
          await evaluate(
            "getComputedStyle(document.documentElement).overflowY === 'hidden'",
          ),
        );
        await cdp.send(
          'Input.dispatchMouseEvent',
          {
            type: 'mouseWheel',
            x: width / 2,
            y: height / 2,
            deltaX: 0,
            deltaY: 350,
          },
          sessionId,
        );
        await delay(150);
        assert.equal(await evaluate('scrollY'), scrollBefore);
        await capture(width);
        await key('Tab', 9);
        assert.ok(
          await evaluate(
            "document.activeElement.matches('#public-navigation nav a')",
          ),
        );
        await key('Escape', 27);
        await waitFor(
          closed + " && document.activeElement.matches('.mobile-menu-toggle')",
          'Escape closes and restores focus',
        );
        assert.equal(await evaluate('scrollY'), scrollBefore);
        assert.notEqual(
          await evaluate(
            'getComputedStyle(document.documentElement).overflowY',
          ),
          'hidden',
        );
        await tap('.mobile-menu-toggle');
        await waitFor(opened, 'menu reopens');
        await tap('.mobile-menu-close');
        await waitFor(closed, 'close button dismisses the modal');
        await tap('.mobile-menu-toggle');
        await waitFor(opened, 'menu before navigation');
        await tap('#public-navigation a[href="/#about"]');
        await waitFor(
          "location.hash === '#about' && " + closed,
          'navigation to the existing About anchor',
        );
        await tap('.mobile-menu-toggle');
        await waitFor(
          opened +
            " && document.querySelector('#public-navigation [aria-current=location]')?.textContent.trim() === 'About'",
          'active About anchor',
        );
        await tap('#public-navigation a[href="/work"]');
        await waitFor(
          "location.pathname === '/work' && " + closed,
          'menu closes after route navigation',
        );
        // A reload acknowledgement can arrive while the old toggle is still clickable.
        const beforeRefresh = await evaluate('performance.timeOrigin');
        await cdp.send('Page.reload', {}, sessionId);
        await waitFor(
          'performance.timeOrigin !== ' +
            beforeRefresh +
            ' && document.readyState === "complete" && ' +
            "location.pathname === '/work' && history.scrollRestoration === 'manual' && " +
            closed +
            " && document.querySelector('.mobile-menu-toggle')?.getClientRects().length > 0",
          'direct route refresh',
        );
        await tap('.mobile-menu-toggle');
        await waitFor(
          opened +
            " && document.querySelector('#public-navigation [aria-current=page]')?.textContent.trim() === 'Portfolio'",
          'active Portfolio after refresh',
        );
      }

      await cdp.send(
        'Emulation.setEmulatedMedia',
        {
          features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
        },
        sessionId,
      );
      assert.ok(
        await evaluate(
          "getComputedStyle(document.querySelector('#public-navigation')).transitionDuration === '0s'",
        ),
      );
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
      await waitFor(closed, 'resizing to desktop closes the mobile modal');
      const widths = [320, 360, 375, 390, 393, 414, 430, 480, 768, 820, 1024];
      const paths = [
        '/',
        '/work',
        '/stories',
        '/about',
        '/enquiry',
        '/studio/login',
        '/not-found',
        ...[
          'outdoor-portraits',
          'evening-pheras-udaipur',
          'dawn-on-the-ghats',
          'sunlit-courtyard-haldi',
          'stone-courtyard-artisan',
          'salt-flats-kutch',
          'before-the-baraat-surat',
          'quiet-monasteries-spiti',
          'afternoon-colonnade-portraits',
        ].map((slug) => '/story/' + slug),
      ];
      const overflow = [];
      for (const path of paths) {
        await cdp.send('Page.navigate', { url: siteOrigin + path }, sessionId);
        await waitFor(
          `location.pathname === ${JSON.stringify(path)} && Boolean(document.querySelector('main h1, h1'))`,
          path + ' heading',
        );
        await evaluate('document.fonts.ready.then(() => true)');
        for (const [width, height] of [
          ...widths.map((width) => [width, 844]),
          [667, 375],
          [1440, 900],
        ]) {
          await cdp.send(
            'Emulation.setDeviceMetricsOverride',
            {
              width,
              height,
              deviceScaleFactor: 1,
              mobile: width < 768,
            },
            sessionId,
          );
          const excess = await evaluate(
            'document.documentElement.scrollWidth - document.documentElement.clientWidth',
          );
          if (excess > 1) overflow.push({ path, width, excess });
          if (
            process.env.PUBLIC_TEST_ARTIFACTS &&
            [320, 820].includes(width) &&
            ['/enquiry', '/work', '/story/evening-pheras-udaipur'].includes(
              path,
            )
          ) {
            const { data } = await cdp.send(
              'Page.captureScreenshot',
              { format: 'png' },
              sessionId,
            );
            writeFileSync(
              join(
                process.env.PUBLIC_TEST_ARTIFACTS,
                path.slice(1).replaceAll('/', '-') + '-' + width + '.png',
              ),
              Buffer.from(data, 'base64'),
            );
          }
        }
      }
      assert.deepEqual(overflow, [], 'Public route page overflow');
      await cdp.send(
        'Page.navigate',
        { url: siteOrigin + '/work?category=wedding' },
        sessionId,
      );
      await waitFor(
        `location.search === '?category=wedding' && document.querySelector('.work-filters [aria-pressed="true"]')?.textContent === 'Wedding'`,
        'direct URL opens the Wedding filter',
      );
      await evaluate(
        `[...document.querySelectorAll('.work-filters button')].find(button => button.textContent === 'Portrait').click()`,
      );
      await waitFor(
        `location.search === '?category=portrait' && document.querySelector('.work-filters [aria-pressed="true"]')?.textContent === 'Portrait' && document.querySelector('link[rel="canonical"]')?.href.endsWith('/work')`,
        'portfolio filter preserves the clean canonical',
      );
      const workScroll = await evaluate(`(() => {
        window.scrollTo(0, 470);
        return window.scrollY;
      })()`);
      assert.ok(workScroll > 0);
      await delay(100);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }, sessionId);
      await cdp.send(
        'Network.emulateNetworkConditions',
        {
          offline: false,
          latency: 180,
          downloadThroughput: 175000,
          uploadThroughput: 75000,
        },
        sessionId,
      );
      try {
        await evaluate(
          `document.querySelector('.work-masonry a[href^="/story/"]').click()`,
        );
        assert.ok(
          await evaluate(
            "Boolean(document.querySelector('.work-masonry, .story-page'))",
          ),
        );
        await waitFor(
          "location.pathname.startsWith('/story/') && Boolean(document.querySelector('.story-page'))",
          'story navigation with throttled CPU and network',
        );
      } finally {
        await cdp.send(
          'Emulation.setCPUThrottlingRate',
          { rate: 1 },
          sessionId,
        );
        await cdp.send(
          'Network.emulateNetworkConditions',
          {
            offline: false,
            latency: 0,
            downloadThroughput: -1,
            uploadThroughput: -1,
          },
          sessionId,
        );
      }
      await evaluate('history.back()');
      await waitFor(
        `location.pathname === '/work' && Boolean(document.querySelector('.work-masonry')) && Math.abs(scrollY - ${workScroll}) <= 1`,
        'scroll restoration after Back',
      );
      await evaluate('history.forward()');
      await waitFor(
        "location.pathname.startsWith('/story/') && Boolean(document.querySelector('.story-page'))",
        'story navigation after Forward',
      );
      for (const [path, width, height] of [
        ['/work', 1440, 900],
        ['/stories', 820, 844],
      ]) {
        await cdp.send(
          'Emulation.setDeviceMetricsOverride',
          { width, height, deviceScaleFactor: 1, mobile: width < 1000 },
          sessionId,
        );
        await cdp.send('Page.navigate', { url: siteOrigin + path }, sessionId);
        const selector = '.story-card-photo .photo-trigger';
        await waitFor(
          `location.pathname === ${JSON.stringify(path)} && history.scrollRestoration === "manual" && Boolean(document.querySelector(${JSON.stringify(selector)}))`,
          path + ' interactive full-image gallery trigger',
        );
        const title = await evaluate(`(() => {
          const trigger = document.querySelector(${JSON.stringify(selector)});
          trigger.scrollIntoView({ block: 'center', behavior: 'instant' });
          return trigger.closest('article').querySelector('h2').textContent.trim();
        })()`);
        assert.equal(
          await evaluate(
            `document.querySelector(${JSON.stringify(selector)}).getAttribute('aria-label')`,
          ),
          'View photograph: ' + title,
        );
        assert.equal(
          await evaluate(
            "document.querySelectorAll('.photo-expand, .photo-trigger button, .photo-trigger a').length",
          ),
          0,
        );
        if (width === 1440) {
          await evaluate(
            "document.querySelector('.work-filters button:last-of-type').focus()",
          );
          await key('Tab', 9);
          assert.ok(
            await evaluate(
              `document.activeElement.matches(${JSON.stringify(selector + ':focus-visible')})`,
            ),
          );
          await evaluate(
            "document.activeElement.scrollIntoView({ block: 'center', behavior: 'instant' })",
          );
          const { x, y } = await evaluate(`(() => {
            const bounds = document.activeElement.getBoundingClientRect();
            return { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
          })()`);
          for (const type of ['mousePressed', 'mouseReleased']) {
            await cdp.send(
              'Input.dispatchMouseEvent',
              { type, x, y, button: 'left', clickCount: 1 },
              sessionId,
            );
          }
        } else {
          await tap(selector, 0.95, 0.08);
        }
        await waitFor(
          `document.querySelector('.photo-viewer:modal .viewer-bar p span')?.textContent.trim() === ${JSON.stringify(title)}`,
          path + ' correct photograph opens from its image',
        );
        await key('ArrowRight', 39);
        await waitFor(
          `document.querySelector('.viewer-bar p span')?.textContent !== ${JSON.stringify(title)}`,
          'keyboard advances the gallery',
        );
        await key('Escape', 27);
        await waitFor(
          "!document.querySelector('.photo-viewer:modal')",
          'gallery closes',
        );
      }

      await cdp.send(
        'Page.navigate',
        { url: siteOrigin + '/story/outdoor-portraits' },
        sessionId,
      );
      await waitFor(
        'history.scrollRestoration === "manual" && Boolean(document.querySelector(".photo-trigger"))',
        'story photo control',
      );
      for (const [width, height] of [
        [320, 568],
        [667, 375],
      ]) {
        await cdp.send(
          'Emulation.setDeviceMetricsOverride',
          {
            width,
            height,
            deviceScaleFactor: 1,
            mobile: true,
          },
          sessionId,
        );
        await evaluate(
          'document.querySelector(".feature-image .photo-trigger").scrollIntoView({ block: "center", behavior: "instant" })',
        );
        await tap(
          '.feature-image .photo-trigger',
          width === 320 ? 0.5 : 0.94,
          0.5,
        );
        await waitFor(
          'Boolean(document.querySelector(".photo-viewer:modal"))',
          width + 'px story photograph modal',
        );
        assert.ok(
          await evaluate(`(() => {
          const viewer = document.querySelector(".photo-viewer");
          const controls = [...viewer.querySelectorAll("button")];
          return getComputedStyle(document.documentElement).overflowY === 'hidden' &&
            controls.every((button) => {
              const { top, bottom, left, right } = button.getBoundingClientRect();
              return top >= 0 && left >= 0 && bottom <= innerHeight && right <= innerWidth;
            });
        })()`),
        );
        await waitFor(
          'document.querySelector(".viewer-image img.viewer-current")?.naturalWidth > 0',
          'responsive lightbox photograph loaded',
        );
        assert.ok(
          await evaluate(`[...document.querySelectorAll('.photo-viewer button')].every(button => {
          const { left, top, width, height } = button.getBoundingClientRect();
          return button.contains(document.elementFromPoint(left + width / 2, top + height / 2));
        })`),
          'the decoded photograph cannot intercept the controls',
        );
        if (!process.env.PUBLIC_SITE_URL) {
          assert.match(
            await evaluate(
              'document.querySelector(".viewer-image img.viewer-current").currentSrc',
            ),
            /\/images\/responsive\/.*\.webp$/,
          );
        }
        if (process.env.PUBLIC_TEST_ARTIFACTS) {
          const { data } = await cdp.send(
            'Page.captureScreenshot',
            { format: 'png' },
            sessionId,
          );
          writeFileSync(
            join(process.env.PUBLIC_TEST_ARTIFACTS, `lightbox-${width}.png`),
            Buffer.from(data, 'base64'),
          );
        }
        const first = await evaluate(
          'document.querySelector(".viewer-bar p").textContent',
        );
        await tap('.viewer-controls button:last-child');
        assert.notEqual(
          await evaluate('document.querySelector(".viewer-bar p").textContent'),
          first,
        );
        const second = await evaluate(
          'document.querySelector(".viewer-bar p").textContent',
        );
        await waitFor(
          'document.querySelector(".viewer-image").getAttribute("aria-busy") === "false"',
          'second photograph decoded before swiping',
        );
        const center = await evaluate(`(() => {
          const { left, top, width, height } = document.querySelector('.viewer-image').getBoundingClientRect();
          return { x: left + width / 2, y: top + height / 2 };
        })()`);
        for (const [type, offset] of [
          ['touchStart', 0],
          ['touchMove', -75],
          ['touchEnd', 0],
        ]) {
          await cdp.send(
            'Input.dispatchTouchEvent',
            {
              type,
              touchPoints:
                type === 'touchEnd'
                  ? []
                  : [{ x: center.x + offset, y: center.y }],
            },
            sessionId,
          );
        }
        await waitFor(
          `document.querySelector('.viewer-bar p').textContent !== ${JSON.stringify(second)} && document.querySelector('.viewer-image').getAttribute('aria-busy') === 'false'`,
          'horizontal swipe displays the next decoded image',
        );
        await key('Escape', 27);
        await waitFor(
          '!document.querySelector(".photo-viewer:modal") && document.activeElement.matches(".photo-trigger")',
          'photo viewer closing and restoring focus',
        );
      }

      await cdp.send(
        'Page.navigate',
        { url: siteOrigin + '/enquiry' },
        sessionId,
      );
      await waitFor(
        'Boolean(document.querySelector(".enquiry-form"))',
        'public enquiry form',
      );
      await cdp.send(
        'Emulation.setDeviceMetricsOverride',
        {
          width: 320,
          height: 844,
          deviceScaleFactor: 1,
          mobile: true,
        },
        sessionId,
      );
      assert.equal(
        await evaluate('document.querySelector("#enquiry-planning").value'),
        '',
      );
      await cdp.send(
        'Page.navigate',
        { url: siteOrigin + '/enquiry?category=Wedding' },
        sessionId,
      );
      await waitFor(
        'document.querySelector("#enquiry-planning")?.value === "Wedding"',
        'editable portfolio event prefill',
      );
      await evaluate(`(() => {
        const input = document.querySelector('#enquiry-planning');
        input.focus();
        input.select();
      })()`);
      await cdp.send(
        'Input.dispatchKeyEvent',
        {
          type: 'keyDown',
          key: 'Backspace',
          code: 'Backspace',
          windowsVirtualKeyCode: 8,
        },
        sessionId,
      );
      await cdp.send(
        'Input.dispatchKeyEvent',
        {
          type: 'keyUp',
          key: 'Backspace',
          code: 'Backspace',
          windowsVirtualKeyCode: 8,
        },
        sessionId,
      );
      assert.equal(
        await evaluate('document.querySelector("#enquiry-planning").value'),
        '',
      );
      const enquiry = await evaluate(`(() => {
        const form = document.querySelector(".enquiry-form");
        form.scrollIntoView({ behavior: "instant" });
        const fields = [...form.querySelectorAll("input.field, textarea.field")];
        return {
          valid: form.checkValidity(),
          order: fields.map((field) => field.name),
          categoryChoices: form.querySelectorAll('input[name="category"], select').length,
          fontSizes: fields.map((field) => parseFloat(getComputedStyle(field).fontSize)),
          contained: fields.every((field) => field.getBoundingClientRect().right <= innerWidth),
        };
      })()`);
      assert.equal(enquiry.valid, false);
      assert.deepEqual(enquiry.order, [
        'name',
        'phone',
        'planning',
        'city',
        'date',
        'requirements',
      ]);
      assert.equal(enquiry.categoryChoices, 0);
      assert.ok(
        enquiry.contained && enquiry.fontSizes.every((size) => size >= 16),
      );
      if (process.env.PUBLIC_TEST_ARTIFACTS) {
        const { data } = await cdp.send(
          'Page.captureScreenshot',
          { format: 'png' },
          sessionId,
        );
        writeFileSync(
          join(process.env.PUBLIC_TEST_ARTIFACTS, 'enquiry-form-320.png'),
          Buffer.from(data, 'base64'),
        );
      }

      await evaluate(`(() => {
        window.conversions = [];
        window.addEventListener('shree:conversion', event => window.conversions.push(event.detail));
        const fetchOriginal = window.fetch.bind(window);
        let attempt = 0;
        window.fetch = (input, ...options) => {
          if (!String(input).endsWith('/enquiries')) return fetchOriginal(input, ...options);
          attempt += 1;
          const first = attempt === 1;
          window.enquiryAttempts = attempt;
          (window.enquiryPayloads ||= []).push(JSON.parse(options[0].body));
          return new Promise(resolve => setTimeout(() => resolve(new Response(
            first ? JSON.stringify({ message: 'Fixture unavailable' }) : '{"submitted":true}',
            { status: first ? 400 : 201, headers: { 'content-type': 'application/json' } },
          )), 400));
        };
        return true;
      })()`);
      await evaluate('document.querySelector(".enquiry-form").requestSubmit()');
      await waitFor(
        'document.querySelector("#enquiry-name-error")?.textContent === "Enter your name." && document.activeElement.id === "enquiry-name"',
        'inline validation and focus',
      );
      assert.equal(await evaluate('window.enquiryAttempts ?? 0'), 0);
      assert.equal(
        await evaluate('document.querySelector("#enquiry-date").required'),
        false,
      );
      assert.equal(
        await evaluate('Boolean(document.querySelector("#whatsapp-message"))'),
        false,
      );
      for (const [selector, value] of [
        ['input[autocomplete="name"]', 'Mobile Audit'],
        ['input[autocomplete="tel"]', '9000000000'],
        ['#enquiry-planning', 'Ring Ceremony / family portraits'],
        ['#enquiry-city', 'Surat'],
      ]) {
        await evaluate(
          `document.querySelector(${JSON.stringify(selector)}).focus()`,
        );
        await cdp.send('Input.insertText', { text: value }, sessionId);
      }
      await evaluate(`(() => {
        const form = document.querySelector('.enquiry-form');
        form.requestSubmit();
        form.requestSubmit();
      })()`);
      await waitFor(
        "document.querySelector('.form-submit button')?.disabled",
        'enquiry pending feedback',
      );
      assert.equal(await evaluate('window.enquiryAttempts'), 1);
      assert.equal(
        await evaluate(
          "document.querySelector('input[autocomplete=name]').disabled",
        ),
        true,
      );
      await waitFor(
        'Boolean(document.querySelector(".enquiry-form [role=alert]"))',
        'enquiry submission error',
      );
      assert.equal(
        await evaluate(
          "document.querySelector('input[autocomplete=name]').disabled",
        ),
        false,
      );
      assert.equal(
        await evaluate(
          `document.querySelector('input[autocomplete="name"]').value`,
        ),
        'Mobile Audit',
      );
      await evaluate(
        `document.querySelector('input[name="recipient"][value="jenil"]').click()`,
      );
      await evaluate('document.querySelector(".enquiry-form").requestSubmit()');
      await waitFor(
        'document.querySelector(".enquiry-form .form-submit")?.textContent.includes("Enquiry saved")',
        'enquiry success with WhatsApp action',
      );
      const result = await evaluate(`(() => {
        const link = new URL(document.querySelector('.form-submit a').href);
        return {
          phone: link.pathname,
          message: link.searchParams.get('text'),
          collapsed: !document.querySelector('.enquiry-message').open,
          payloads: window.enquiryPayloads,
        };
      })()`);
      if (!process.env.PUBLIC_SITE_URL) {
        assert.deepEqual(await evaluate('window.conversions'), [
          'enquiry_saved',
        ]);
        const clicks = await evaluate(`(() => {
          for (const selector of ['.form-submit a', 'a[href^="tel:"]']) {
            const link = document.querySelector(selector);
            link.addEventListener('click', event => event.preventDefault(), { once: true });
            link.click();
          }
          return window.conversions;
        })()`);
        assert.deepEqual(clicks, [
          'enquiry_saved',
          'whatsapp_click',
          'phone_click',
        ]);
      }
      assert.equal(result.phone, '/916351195084');
      assert.match(result.message, /^Hello Jenil,/);
      assert.match(result.message, /Mobile Audit/);
      assert.match(
        result.message,
        /Event or service:\* Ring Ceremony \/ family portraits/,
      );
      assert.equal(
        result.payloads[1].category,
        'Ring Ceremony / family portraits',
      );
      assert.doesNotMatch(result.message, /Preferred Date/);
      assert.equal(result.collapsed, true);
      assert.equal(result.payloads.length, 2);
      assert.deepEqual(result.payloads[0], result.payloads[1]);
      assert.equal(result.payloads[1].date, '');
      // Vite preview sets NODE_ENV for the built-site checks above.
      // Start the dev check with the same mode as a normal Vite invocation.
      const previousMode = process.env.NODE_ENV;
      let development;
      try {
        process.env.NODE_ENV = 'development';
        development = await createServer({
          cacheDir: join(profile, 'vite-dev'),
          server: { host: '127.0.0.1', port: 0, hmr: false },
        });
        await development.listen();
        const local =
          'http://127.0.0.1:' + development.httpServer.address().port;
        const hasArtwork = (name) =>
          existsSync(
            new URL(
              `../src/data/about-review-local/heritage/${name}.webp`,
              import.meta.url,
            ),
          );
        const localAboutHtml = await (await fetch(local + '/about')).text();
        if (hasArtwork('courtyard-360')) {
          assert.match(
            localAboutHtml,
            /rel="preload" as="image" imagesrcset="[^"]*courtyard-360\.webp/,
          );
        }
        for (const width of [1440, 390]) {
          await cdp.send(
            'Emulation.setDeviceMetricsOverride',
            {
              width,
              height: 900,
              deviceScaleFactor: 1,
              mobile: width < 768,
            },
            sessionId,
          );
          await cdp.send('Page.navigate', { url: local + '/' }, sessionId);
          await waitFor(
            `location.origin === ${JSON.stringify(local)} && Boolean(document.querySelector('#brothers-home-title'))`,
            'local founder introduction without query parameters',
            20000,
          );
          if (width < 768) {
            await evaluate(
              "document.querySelector('.mobile-menu-toggle').click()",
            );
            await waitFor(
              "document.querySelector('#public-navigation')?.open",
              'local mobile menu',
            );
          }
          await evaluate(`[...document.querySelectorAll('header a[href="/#about"], #public-navigation a[href="/#about"]')]
            .find(a => a.getClientRects().length).click()`);
          await waitFor(
            "location.hash === '#about' && location.search === ''",
            'local About anchor',
          );
          assert.match(
            await evaluate("document.querySelector('#about').innerText"),
            /Three brothers\.\s+One vision\./,
          );
          assert.match(
            await evaluate("document.querySelector('#about').innerText"),
            /creative storytelling together since 2026/i,
          );
          assert.equal(
            await evaluate(
              "document.querySelectorAll('#about img[alt*=courtyard][loading=lazy]').length",
            ),
            Number(hasArtwork('courtyard-360')),
          );
          await evaluate(
            `document.querySelector('#about a[href="/about"]').click()`,
          );
          await waitFor(
            "location.pathname === '/about' && location.search === '' && Boolean(document.querySelector('#brothers-title'))",
            'plain local About route',
          );
          for (let pass = 0; pass < 2; pass++) {
            if (pass) {
              const previousLoad = await evaluate('performance.timeOrigin');
              await cdp.send('Page.reload', {}, sessionId);
              await waitFor(
                `performance.timeOrigin !== ${previousLoad} && Boolean(document.querySelector('#brothers-title')) && document.readyState === 'complete'`,
                'local About refresh',
              );
            }
            assert.match(
              await evaluate(
                "document.querySelector('#brothers-title').innerText",
              ),
              /Three brothers\.\s+One vision\.\s+Countless stories\./,
            );
            assert.deepEqual(
              await evaluate(
                "[...document.querySelectorAll('.brothers-profile h3')].map(h => h.textContent)",
              ),
              ['Prince', 'Darshan', 'Jenil'],
            );
            assert.deepEqual(
              await evaluate(
                "[...document.querySelectorAll('.brothers-principles h3')].map(h => h.textContent)",
              ),
              [
                'Authentic moments',
                'Thoughtful storytelling',
                'Personal connection',
              ],
            );
            assert.equal(
              await evaluate(
                "document.querySelectorAll('.brothers-hero img[fetchpriority=high][alt*=courtyard]').length",
              ),
              Number(hasArtwork('courtyard-360')),
            );
            assert.deepEqual(
              await evaluate(
                "[...document.querySelectorAll('.brothers-portraits img[loading=lazy]')].map(img => img.closest('article').querySelector('h3').textContent)",
              ),
              ['Prince', 'Darshan', 'Jenil'].filter((name) =>
                hasArtwork(name.toLowerCase() + '-320'),
              ),
            );
            assert.equal(
              await evaluate(
                "document.querySelector('.brothers-invitation a.primary-action')?.getAttribute('href')",
              ),
              '/enquiry',
            );
            assert.doesNotMatch(
              await evaluate(
                "document.querySelector('.brothers-page').innerText",
              ),
              /Photo awaiting owner approval|group portrait pending/i,
            );
            assert.equal(
              await evaluate(
                'document.documentElement.scrollWidth === document.documentElement.clientWidth',
              ),
              true,
            );
            await waitFor(
              "document.querySelector('meta[name=robots]')?.content === 'noindex, nofollow'",
              'private local review metadata',
            );
          }
        }
      } finally {
        await development?.close();
        if (previousMode === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = previousMode;
      }
      assert.deepEqual(browserErrors, [], 'No page or hydration errors');
    } finally {
      if (cdp) cdp.close();
      if (chrome && chrome.exitCode === null) {
        chrome.kill('SIGTERM');
        await Promise.race([once(chrome, 'exit'), delay(3000)]);
      }
      await server?.close();
      rmSync(profile, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 100,
      });
    }
  },
);
