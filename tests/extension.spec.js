import {test, expect} from './fixtures.js';

test.describe('Open New Tab After Current Tab', () => {
  test('service worker is loaded', async ({context}) => {
    let [serviceWorker] = context.serviceWorkers();
    serviceWorker ||= await context.waitForEvent('serviceworker');
    expect(serviceWorker).toBeTruthy();
    expect(serviceWorker.url()).toContain('background.js');
  });

  test('a foreground tab without an opener moves beside the current tab and is reselected', async ({context}) => {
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

    const tabsBefore = await serviceWorker.evaluate(() => chrome.tabs.query({currentWindow: true}));
    const activeTab = tabsBefore.find(tab => tab.active);
    const activatedTabIds = await serviceWorker.evaluateHandle(() => {
      const tabIds = [];
      chrome.tabs.onActivated.addListener(({tabId}) => {
        tabIds.push(tabId);
      });
      return tabIds;
    });

    // Match a browser extension popup opening a link without an opener tab.
    const newTab = await serviceWorker.evaluate(() => chrome.tabs.create({url: 'about:blank'}));
    expect(newTab.openerTabId).toBeUndefined();
    expect(newTab.index).toBeGreaterThan(activeTab.index + 1);

    await expect.poll(() => serviceWorker.evaluate(async tabId => {
      const {index} = await chrome.tabs.get(tabId);
      return index;
    }, newTab.id)).toBe(activeTab.index + 1);
    await expect.poll(() => activatedTabIds.jsonValue()).toEqual([newTab.id, activeTab.id, newTab.id]);
  });
});
