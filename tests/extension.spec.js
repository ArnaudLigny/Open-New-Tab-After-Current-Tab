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

  test('a new tab opened from the last tab of the last group joins the group', async ({context}) => {
    let [serviceWorker] = context.serviceWorkers();
    serviceWorker ||= await context.waitForEvent('serviceworker');

    const [firstPage] = context.pages();
    const groupedPage = await context.newPage();
    await groupedPage.waitForTimeout(600);

    // Group the last tab of the window: nothing (tab or group) follows it.
    const [lastTab] = await serviceWorker.evaluate(() => chrome.tabs.query({currentWindow: true, active: true}));
    const groupId = await serviceWorker.evaluate(tabId => chrome.tabs.group({tabIds: tabId}), lastTab.id);

    // Reactivate the grouped tab so the extension records its group.
    await firstPage.bringToFront();
    await firstPage.waitForTimeout(600);
    await groupedPage.bringToFront();
    await expect.poll(() => serviceWorker.evaluate(async windowId => {
      const state = await chrome.storage.session.get([`currentIndex_${windowId}`, `currentGroup_${windowId}`]);
      return [state[`currentIndex_${windowId}`], state[`currentGroup_${windowId}`]];
    }, lastTab.windowId)).toEqual([lastTab.index, groupId]);

    // Like Ctrl+T: the new tab is created at the end of the strip, outside the group,
    // which is already right after the current tab.
    const newTab = await serviceWorker.evaluate(() => chrome.tabs.create({url: 'about:blank'}));
    expect(newTab.index).toBe(lastTab.index + 1);
    expect(newTab.groupId).toBe(-1);

    await expect.poll(() => serviceWorker.evaluate(async tabId => {
      const tab = await chrome.tabs.get(tabId);
      return tab.groupId;
    }, newTab.id)).toBe(groupId);
    const tab = await serviceWorker.evaluate(tabId => chrome.tabs.get(tabId), newTab.id);
    expect(tab.index).toBe(lastTab.index + 1);
  });
});
