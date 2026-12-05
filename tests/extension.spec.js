import {test, expect} from './fixtures.js';

test.describe('Open New Tab After Current Tab', () => {
  test('service worker is loaded', async ({context}) => {
    let [serviceWorker] = context.serviceWorkers();
    serviceWorker ||= await context.waitForEvent('serviceworker');
    expect(serviceWorker).toBeTruthy();
    expect(serviceWorker.url()).toContain('background.js');
  });

  test('new tab opens after the current active tab', async ({context}) => {
    let [serviceWorker] = context.serviceWorkers();
    serviceWorker ||= await context.waitForEvent('serviceworker');

    // Open two extra tabs so there are several tabs to move between.
    const page1 = await context.newPage();
    await page1.waitForTimeout(600);
    const page2 = await context.newPage();
    await page2.waitForTimeout(600);

    // Activate page1 and wait for the extension's 300 ms debounce to settle.
    await page1.bringToFront();
    await page1.waitForTimeout(600);

    // Snapshot the current state: active tab index + total tab count.
    const tabsBefore = await serviceWorker.evaluate(() => chrome.tabs.query({currentWindow: true}));
    const activeTab = tabsBefore.find(tab => tab.active);
    const activeIndex = activeTab.index;
    const totalBefore = tabsBefore.length;

    // Open a new tab — the extension should move it to activeIndex + 1.
    const newPage = await context.newPage();
    // Wait for the extension's onCreated handler to finish moving the tab.
    await newPage.waitForTimeout(600);

    const tabsAfter = await serviceWorker.evaluate(() => chrome.tabs.query({currentWindow: true}));

    expect(tabsAfter.length).toBe(totalBefore + 1);

    // Identify the newly created tab by elimination.
    const beforeIds = new Set(tabsBefore.map(t => t.id));
    const newTab = tabsAfter.find(t => !beforeIds.has(t.id));
    expect(newTab).toBeTruthy();
    expect(newTab.index).toBe(activeIndex + 1);
  });

  test('moving a background tab keeps its opener active', async ({context}) => {
    let [serviceWorker] = context.serviceWorkers();
    serviceWorker ||= await context.waitForEvent('serviceworker');

    const [openerPage] = context.pages();
    await context.newPage();
    await openerPage.bringToFront();

    const [opener] = await serviceWorker.evaluate(() => chrome.tabs.query({currentWindow: true, active: true}));
    await expect.poll(() => serviceWorker.evaluate(async windowId => {
      const key = `currentIndex_${windowId}`;
      const state = await chrome.storage.session.get(key);
      return state[key];
    }, opener.windowId)).toBe(opener.index);

    const targetIndex = opener.index + 1;
    const [, backgroundTab] = await Promise.all([
      // Wait for the whole move handler, including the tab strip workaround.
      context.waitForEvent('console', message => message.text() === `${opener.windowId}: tabs.onCreated - move to: ${targetIndex}`),
      serviceWorker.evaluate(({id, windowId, index}) => chrome.tabs.create({
        windowId,
        openerTabId: id,
        active: false,
        index: index + 2,
      }), opener),
    ]);

    expect(backgroundTab.index).toBeGreaterThan(targetIndex);
    const tabs = await serviceWorker.evaluate(windowId => chrome.tabs.query({windowId}), opener.windowId);
    expect(tabs.find(tab => tab.id === backgroundTab.id)?.index).toBe(targetIndex);
    expect(tabs.find(tab => tab.active)?.id).toBe(opener.id);
  });
});
