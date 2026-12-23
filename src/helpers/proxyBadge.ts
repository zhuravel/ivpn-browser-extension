import { checkDomain } from '@/helpers/domain';
import { isLocalOrReservedIP } from '@/helpers/socksProxy/socksProxy';
import { ProxyDetails } from '@/helpers/socksProxy/socksProxy.types';
import { getActiveTab } from '@/helpers/tabs';

export const updateCurrentTabProxyBadge = async () => {
  const activeTab = await getActiveTab();

  if (activeTab) {
    await updateTabProxyBadge(activeTab);
  }
};

// Everything shown comes from the tab's own URL: the tab may not be the active one
export const updateTabProxyBadge = async (tab: browser.tabs.Tab) => {
  const { id: tabId, url } = tab;
  const { excludedHosts } = await browser.storage.local.get('excludedHosts');
  const { hostProxiesDetails } = await browser.storage.local.get('hostProxiesDetails');
  const { globalProxyDetails } = await browser.storage.local.get('globalProxyDetails');
  const { randomProxyMode } = await browser.storage.local.get('randomProxyMode');

  const hostProxiesDetailsParsed = JSON.parse(hostProxiesDetails);
  const excludedHostsParsed = JSON.parse(excludedHosts);
  const globalProxyDetailsParsed = JSON.parse(globalProxyDetails);
  const randomProxyModeParsed = JSON.parse(randomProxyMode);

  const tabHost = new URL(url!).hostname;
  const { domain, fullHost, hasSubdomain } = checkDomain(tabHost);

  // Block for local/reserved IPs
  if (isLocalOrReservedIP(tabHost)) {
    browser.browserAction.setTitle({ tabId, title: 'Local/Reserved IP - No proxy needed' });
    await setTabExtBadge(tab, false, false);
    return;
  }

  // 0. Check for random proxy mode
  if (randomProxyModeParsed) {
    // If it's random proxy mode, we show a shuffle icon on the badge
    const title = `Random proxy`;
    browser.browserAction.setTitle({ tabId, title });
    await setTabExtBadge(tab, true, false, '🔀', true);
    return;
  }

  // 1. Never proxy, on the host or its parent domain, wins over any proxy, as in routing
  const excludedHost = [fullHost, domain].find((host) => excludedHostsParsed.includes(host));
  if (excludedHost) {
    browser.browserAction.setTitle({ tabId, title: `${excludedHost} is set to never be proxied` });
    await setTabExtBadge(tab, false, true);
    return;
  }

  // 2. Subdomain proxy, then domain proxy, then global proxy
  const proxyDetails: ProxyDetails | undefined = [
    hasSubdomain ? hostProxiesDetailsParsed[fullHost] : undefined,
    hostProxiesDetailsParsed[domain],
    globalProxyDetailsParsed,
  ].find((details) => details?.socksEnabled);

  if (proxyDetails) {
    const { city, country, countryCode, server, proxyDNS } = proxyDetails;
    const proxyDNSMessage = proxyDNS ? 'DNS proxied' : 'DNS not proxied';
    const title = `${city}, ${country}\nServer: ${server}\n${proxyDNSMessage}`;
    browser.browserAction.setTitle({ tabId, title });
    await setTabExtBadge(tab, true, false, countryCode);
    return;
  }

  // 3. Default: no proxy
  browser.browserAction.setTitle({ tabId, title: 'Proxy not in use' });
  await setTabExtBadge(tab, false, false);
};

const setTabExtBadge = async (
  tab: browser.tabs.Tab,
  proxy = true,
  isExcluded = false,
  countryCode = 'P',
  randomProxyMode = false,
) => {
  const { id: tabId } = tab;

  if (isExcluded) {
    browser.browserAction.setBadgeText({ text: '🚫', tabId });
    browser.browserAction.setBadgeBackgroundColor({ color: '#ffd646', tabId });
    browser.browserAction.setBadgeTextColor({ color: 'black', tabId });
  } else if (proxy) {
    browser.browserAction.setBadgeText({ text: countryCode.toUpperCase(), tabId });
    browser.browserAction.setBadgeBackgroundColor({ color: '#ffd646', tabId });
    browser.browserAction.setBadgeTextColor({ color: 'black', tabId });
  } else if (randomProxyMode) {
    browser.browserAction.setBadgeText({ text: countryCode, tabId });
  } else {
    browser.browserAction.setBadgeText({ text: '', tabId });
  }
};
