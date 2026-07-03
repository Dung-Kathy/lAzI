/**
 * Background service worker: routes the global shortcut to the content
 * script's overlay and opens the side-panel dashboard on request.
 */

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-assistant") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id != null) {
    chrome.tabs.sendMessage(tab.id, { type: "LAZI_TOGGLE" }).catch(() => {
      // No content script on this page (e.g. chrome:// pages) — ignore.
    });
  }
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type === "LAZI_OPEN_DASHBOARD" && sender.tab?.id != null) {
    chrome.sidePanel.open({ tabId: sender.tab.id });
  }
});
