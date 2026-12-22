export const reloadMatchingTabs = async (url: string) => {
  const urlPattern = `*://*.${url}/*`;

  const tabs = await browser.tabs.query({ url: urlPattern });
  tabs.forEach((tab) => {
    if (tab.id) {
      browser.tabs.reload(tab.id);
    }
  });
};

export const reloadGlobalProxiedTabs = async (excludedURLs: string[]) => {
  const tabs = await browser.tabs.query({ url: '*://*/*' });

  const tabsToReload = tabs.filter((tab) => {
    if (!tab.url) {
      return false;
    }
    return !isExcludedURL(tab.url, excludedURLs);
  });

  tabsToReload.forEach((tab) => {
    if (tab.id) {
      browser.tabs.reload(tab.id);
    }
  });
};

const isExcludedURL = (url: string, excludedURLs: string[]): boolean => {
  const { hostname } = new URL(url);
  return excludedURLs.some((excludedUrl) => hostname === excludedUrl);
};

export const getActiveTabDetails = async () => {
  const activeTab = await getActiveTab();

  // activeTab will be null if tabs permission has not been granted
  if (!activeTab?.url) {
    return { host: '', protocol: '', isAboutPage: false, isExtensionPage: false };
  }

  const activeTabURL = new URL(activeTab.url);

  return {
    host: activeTabURL.hostname,
    protocol: activeTabURL.protocol,
    isAboutPage: activeTabURL.protocol === 'about:',
    isExtensionPage: activeTabURL.protocol === 'moz-extension:',
  };
};

export const getActiveTab = async () => {
  const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
  return activeTab;
};
