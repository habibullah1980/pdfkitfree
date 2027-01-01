/* global chrome, MENU_ITEMS */
// MENU_ITEMS is written above this line by extension/build.ts.

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    for (const { url: _url, ...item } of MENU_ITEMS) chrome.contextMenus.create(item);
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const item = MENU_ITEMS.find((i) => i.id === info.menuItemId);
  if (!item || !item.url) return;
  const ownPage = !item.url.startsWith('https:');
  const options = { url: ownPage ? chrome.runtime.getURL(item.url) : item.url };
  // Open next to the current tab, in the same (possibly private) window.
  // PDF viewers can report a tab without a real position, and Chrome
  // does not show an extension's own pages in incognito windows.
  if (tab && !(ownPage && tab.incognito) && tab.index >= 0 && tab.windowId >= 0) {
    options.index = tab.index + 1;
    options.windowId = tab.windowId;
  }
  chrome.tabs.create(options);
});
