import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const base = process.env.TEST_URL ?? 'http://localhost:3000';
const artifacts = resolve('test-results');
mkdirSync(artifacts, { recursive: true });
const profile = mkdtempSync(join(artifacts, 'highfive-chrome-'));
const executable = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const chrome = spawn(executable, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank',
], { windowsHide: true, stdio: 'ignore' });

let browserError;
chrome.on('error', error => { browserError = error; });
let socket;
let sequence = 0;
const pending = new Map();
const errors = [];
const checks = [];

async function until(predicate, label, timeout = 90000) {
  const started = Date.now();
  do {
    if (await predicate()) return;
    await delay(125);
  } while (Date.now() - started < timeout);
  throw new Error('Timed out waiting for ' + label);
}

function command(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolveCommand, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error('Browser timeout: ' + method));
    }, 90000);
    pending.set(id, message => {
      clearTimeout(timer);
      if (message.error) reject(new Error(message.error.message));
      else resolveCommand(message.result);
    });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const response = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text);
  return response.result.value;
}

async function go(route) {
  await command('Page.navigate', { url: base + route });
  await until(() => evaluate('document.readyState === "complete" && !!document.querySelector("main h1")'), route);
  await delay(160);
}

async function click(selector) {
  const found = await evaluate('(() => { const item = document.querySelector(' + JSON.stringify(selector) + '); if (!item) return false; item.click(); return true; })()');
  assert.ok(found, 'Missing ' + selector);
  await delay(100);
}

async function fill(selector, value) {
  const quoted = JSON.stringify(selector);
  await evaluate('(() => { const item = document.querySelector(' + quoted + '); const proto = Object.getPrototypeOf(item); Object.getOwnPropertyDescriptor(proto, "value").set.call(item, ' + JSON.stringify(value) + '); item.dispatchEvent(new Event(item instanceof HTMLSelectElement ? "change" : "input", { bubbles: true })); })()');
  await delay(80);
}

async function screenshot(name, fullPage = false) {
  const size = fullPage ? (await command('Page.getLayoutMetrics')).cssContentSize : undefined;
  const { data } = await command('Page.captureScreenshot', {
    format: 'png', ...(size && { captureBeyondViewport: true, clip: { x: 0, y: 0, width: size.width, height: size.height, scale: 1 } }),
  });
  writeFileSync(join(artifacts, name + '.png'), Buffer.from(data, 'base64'));
}

async function viewport(width, height) {
  await command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
}

function pass(label) {
  checks.push(label);
  console.log('PASS ' + label);
}

try {
  const portFile = join(profile, 'DevToolsActivePort');
  await until(() => {
    if (browserError) throw browserError;
    return existsSync(portFile);
  }, 'headless Chrome');
  const port = readFileSync(portFile, 'utf8').split(/\r?\n/)[0];
  const targets = await fetch('http://127.0.0.1:' + port + '/json').then(response => response.json());
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolveOpen, reject) => {
    socket.addEventListener('open', resolveOpen, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
    if (message.method === 'Runtime.exceptionThrown') {
      errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
    }
  });

  await command('Page.enable');
  await command('Page.bringToFront');
  await command('Runtime.enable');
  await command('DOM.enable');
  await viewport(1024, 1536);
  await go('/');
  await until(() => evaluate('document.querySelectorAll(".featured-card").length === 2 && document.fonts.status === "loaded"'), 'homepage assets');
  await evaluate('Promise.all(Array.from(document.images, image => image.decode()))');
  await screenshot('highfive-desktop');
  assert.equal(await evaluate('document.querySelector(".cart-count").textContent'), '0');
  assert.equal(await evaluate('document.querySelectorAll(".category-card").length'), 6);
  await click('.hero-dots button:nth-child(2)');
  assert.match(await evaluate('document.querySelector("h1").textContent'), /A Gift Made/);
  await click('.hero-dots button:first-child');
  pass('Reference homepage, empty cart and collection carousel');

  await click('.featured-card:first-child [aria-label^="Increase quantity"]');
  await click('.featured-card:first-child .add-button');
  await click('.featured-card:nth-child(2) .add-button');
  await go('/');
  await until(() => evaluate('document.querySelector(".cart-count").textContent === "3"'), 'persisted cart');
  await click('.cart-icon');
  assert.equal(await evaluate('document.querySelector("dialog .subtotal strong").textContent'), 'GH₵600.00');
  await click('dialog .cart-line:nth-child(2) [aria-label^="Increase quantity"]');
  assert.equal(await evaluate('document.querySelector("dialog .subtotal strong").textContent'), 'GH₵900.00');
  await click('dialog .cart-line:nth-child(2) [aria-label^="Decrease quantity"]');
  await command('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
  await until(() => evaluate('!document.querySelector("dialog[open]")'), 'cart closed with Escape');
  pass('Persisted cart, quantities, drawer totals and keyboard dismissal');

  await go('/shop');
  const loadedShopImages = async () => {
    await until(() => evaluate('Array.from(document.querySelectorAll(".catalog-results .product-image-link img")).every(image => image.complete && image.naturalWidth > 0 && getComputedStyle(image).objectFit === "contain")'), 'full shop product photos');
    return evaluate('Array.from(document.querySelectorAll(".catalog-results .product-image-link img"), image => image.currentSrc)');
  };
  assert.ok(await evaluate('Array.from(document.querySelectorAll(".check-filter")).every(item => item.getBoundingClientRect().right <= document.querySelector(".catalog-filters").getBoundingClientRect().right)'), 'Filter labels reach outside the sidebar');
  assert.equal(await evaluate('document.querySelector(".catalog-count").textContent'), 'Showing 1–12 of 23 products');
  assert.equal(await evaluate('document.querySelector(".catalog-pagination button:first-child").disabled'), true);
  const firstPagePhotos = await loadedShopImages();
  assert.equal(firstPagePhotos.length, 12);
  await click('.catalog-pagination button:last-child');
  assert.equal(await evaluate('document.querySelector(".catalog-count").textContent'), 'Showing 13–23 of 23 products');
  assert.equal(await evaluate('document.querySelector(".catalog-pagination button:last-child").disabled'), true);
  const secondPagePhotos = await loadedShopImages();
  assert.equal(secondPagePhotos.length, 11);
  assert.equal(new Set([...firstPagePhotos, ...secondPagePhotos]).size, 23);
  await click('.catalog-pagination button:first-child');
  assert.equal(await evaluate('document.querySelector(".catalog-pagination [aria-current]").textContent'), '1');
  await click('.catalog-pagination [aria-label="Page 2"]');
  await fill('input[aria-label="Search products"]', 'watch bracelet');
  assert.equal(await evaluate('document.querySelector(".catalog-count").textContent'), '1 product');
  assert.equal(await evaluate('!!document.querySelector(".catalog-pagination")'), false);
  await click('.filter-title button');
  assert.equal(await evaluate('document.querySelector(".catalog-pagination [aria-current]").textContent'), '1');
  pass('Catalogue pagination displays all 23 full product photos across both pages and resets on search');
  await fill('.catalog-toolbar select', 'descending');
  assert.equal(await evaluate('document.querySelector(".product-card .price").textContent'), 'GH₵300.00');
  await fill('.price-filter label:last-child input', '175');
  assert.equal(await evaluate('document.querySelector(".catalog-count").textContent'), 'Showing 1–11 of 11 products');
  await click('.filter-fields fieldset:last-child label:last-child input');
  assert.equal(await evaluate('document.querySelectorAll(".product-card").length'), 0);
  await click('.filter-title button');
  assert.equal(await evaluate('document.querySelectorAll(".product-card").length'), 12);
  await click('.quick-view-trigger');
  assert.ok(await evaluate('!!document.querySelector("dialog[open]")'));
  await click('dialog [aria-label="Close dialog"]');
  await go('/search?q=watch%20link');
  assert.equal(await evaluate('document.querySelectorAll(".product-card").length'), 1);
  await fill('input[aria-label="Search products"]', 'watch bracelet');
  assert.equal(await evaluate('document.querySelector(".product-card .price").textContent'), 'GH₵150.00');
  await go('/search?q=photo');
  assert.ok(await evaluate('Array.from(document.querySelectorAll(".product-card h3")).some(title => title.textContent === "Personalized Photo Pendant")'));
  await go('/collections/jewellery-sets');
  assert.equal(await evaluate('document.querySelectorAll(".product-card").length'), 6);
  await go('/collections/rings');
  assert.match(await evaluate('document.querySelector("main").innerText'), /coming soon/);
  pass('Search, collection routes, price and availability filters, sorting and quick view');

  await go('/product/personalized-photo-pendant');
  await click('[aria-label="Next product photo"]');
  assert.match(await evaluate('document.querySelector(".gallery-frame img").src'), /photo-pendant-upper-detail/);
  await click('[aria-label="Enlarge product photo"]');
  assert.ok(await evaluate('!!document.querySelector("dialog[open] .zoom-photo")'));
  await click('dialog [aria-label="Close dialog"]');
  await click('.product-actions .wish-button');
  await go('/wishlist');
  await until(() => evaluate('!!document.querySelector(".product-card")'), 'persisted wishlist');
  await go('/product/personalized-photo-pendant');
  await screenshot('highfive-product');
  await click('#product-tab-1');
  assert.match(await evaluate('document.querySelector("#product-tab-panel").textContent'), /HF-001/);
  await click('#product-tab-2');
  assert.match(await evaluate('document.querySelector("#product-tab-panel").textContent'), /no customer reviews/);
  const documentNode = await command('DOM.getDocument');
  const fileInput = await command('DOM.querySelector', { nodeId: documentNode.root.nodeId, selector: '.portrait-picker input[type=file]' });
  await command('DOM.setFileInputFiles', { nodeId: fileInput.nodeId, files: [join(artifacts, 'highfive-desktop.png')] });
  await until(() => evaluate('!!document.querySelector(".portrait-select img")'), 'portrait preview');
  await click('.portrait-remove');
  assert.equal(await evaluate('!!document.querySelector(".portrait-select img")'), false);
  await fill('.product-actions textarea', 'Photo of my mother');
  await click('.product-buy button[type=submit]');
  await until(() => evaluate('location.pathname === "/checkout" && !!document.getElementById("whatsapp-preview")'), 'single-item checkout');
  await until(() => evaluate('document.getElementById("whatsapp-preview").value.includes("Photo of my mother")'), 'direct personalization');
  assert.ok(!(await evaluate('document.getElementById("whatsapp-preview").value')).includes('King Bracelet'));
  pass('Product gallery, zoom, wishlist persistence and single-item customization');

  await go('/checkout');
  await until(() => evaluate('!!document.getElementById("whatsapp-preview")'), 'checkout hydration');
  await click('.checkout-sheet button[type="submit"]');
  assert.ok(await evaluate('!!document.getElementById("order-name-error")'));
  await fill('input[name="name"]', 'Test Shopper');
  await fill('input[name="phone"]', '0241234567');
  await fill('input[name="area"]', 'Accra');
  await fill('textarea[name="notes"]', 'Gift delivery');
  await fill('select[name="method"]', 'Pickup');
  assert.equal(await evaluate('!!document.querySelector("input[name=area]")'), false);
  assert.ok(!(await evaluate('document.getElementById("whatsapp-preview").value')).includes('Delivery area'));
  await fill('select[name="method"]', 'Delivery');
  await screenshot('highfive-checkout');
  await click('.checkout-sheet button[type="submit"]');
  await until(() => evaluate('location.pathname === "/confirmation" && !!document.getElementById("ready-order-message")'), 'order-ready page');
  const checkout = await evaluate('({ message: document.getElementById("ready-order-message").value, href: document.querySelector(".confirmation-actions a")?.href })');
  assert.match(checkout.message, /Personalized Photo Pendant \(HF-001\)/);
  assert.match(checkout.message, /King Bracelet and Necklace Set \(HF-002\)/);
  assert.match(checkout.message, /Order subtotal: GH₵600.00/);
  assert.match(checkout.message, /Delivery area: Accra/);
  assert.match(checkout.message, /Notes: Gift delivery/);
  assert.equal(await evaluate('document.querySelector(".cart-count").textContent'), '3');
  assert.ok(!await evaluate('JSON.stringify(localStorage).includes("Test Shopper")'));
  if (checkout.href) {
    const url = new URL(checkout.href);
    assert.equal(url.origin, 'https://wa.me');
    assert.match(url.pathname, /^\/[1-9]\d{7,14}$/);
    if (process.env.TEST_WHATSAPP_NUMBER) assert.equal(url.pathname, '/' + process.env.TEST_WHATSAPP_NUMBER);
    assert.equal(url.searchParams.get('text'), checkout.message);
  }
  await evaluate('Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async message => { window.highfiveCopied = message } } })');
  await click('.confirmation-actions button');
  assert.equal(await evaluate('window.highfiveCopied'), checkout.message);
  await screenshot('highfive-order-ready');
  await click('.confirmation-links a:last-child');
  await until(() => evaluate('location.pathname === "/checkout" && document.querySelector("input[name=name]")?.value === "Test Shopper"'), 'retained checkout details');
  pass('Checkout validates details, retains them on edit and prepares a combined WhatsApp order');
  const routes = ['/', '/shop', '/collections', '/collections/earrings', '/product/personalized-photo-pendant', '/cart', '/checkout', '/wishlist', '/search?q=gold', '/about', '/contact', '/contact?topic=custom', '/confirmation', '/faq', '/policies/delivery', '/policies/returns', '/policies/privacy', '/policies/terms'];
  for (const width of [390, 768, 1280]) {
    await viewport(width, 900);
    for (const route of routes) {
      await go(route);
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), 'Overflow on ' + route + ' at ' + width + 'px');
      if (route === '/' && width === 390) await screenshot('highfive-mobile');
      if (width === 390 && route === '/product/personalized-photo-pendant') await screenshot('highfive-product-mobile');
      if (width === 1280 && ['/shop','/collections/jewellery-sets','/collections','/cart','/contact','/about','/faq','/policies/delivery','/policies/privacy'].includes(route)) {
        await screenshot('highfive-' + route.slice(1).replaceAll('/', '-'));
      }
    }
  }
  await viewport(390, 844);
  await go('/shop');
  await click('.catalog-pagination button:last-child');
  assert.equal(await evaluate('document.querySelector(".catalog-count").textContent'), 'Showing 13–23 of 23 products');
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), 'Mobile catalogue page two overflows');
  await go('/');
  await click('.menu-trigger');
  assert.ok(await evaluate('!!document.querySelector("dialog .drawer-links")'));
  await click('dialog [aria-label="Close dialog"]');
  await click('.mobile-nav button');
  assert.ok(await evaluate('!!document.querySelector("dialog input[type=search]")'));
  await click('dialog [aria-label="Close dialog"]');
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await go('/');
  assert.ok(await evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches'));
  pass('All storefront routes fit at 390, 768 and 1280 pixels, with working mobile navigation');

  const missing = await fetch(base + '/product/unknown-example');
  assert.equal(missing.status, 404);
  const detail = await fetch(base + '/product/personalized-photo-pendant').then(response => response.text());
  assert.match(detail, /application\/ld\+json/);
  assert.match(detail, /og:image/);
  assert.deepEqual(errors, []);
  pass('Product metadata, 404 status and browser runtime checks');
} catch (error) {
  console.error(error);
  if (socket?.readyState === WebSocket.OPEN) await screenshot('highfive-failure').catch(() => {});
  process.exitCode = 1;
} finally {
  writeFileSync(join(artifacts, 'highfive-checks.json'), JSON.stringify({ checks, errors }, null, 2));
  if (socket?.readyState === WebSocket.OPEN) {
    socket.close();
  }
  chrome.kill();
}





