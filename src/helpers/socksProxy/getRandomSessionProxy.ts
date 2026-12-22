import { baseConfig, defaultProxyHost } from '@/helpers/socksProxy/constants';
import { refreshProxy } from '@/helpers/socksProxy/refreshStoredHosts';
import { SocksProxy } from '@/helpers/socksProxy/socksProxies.types';
import {
  ProxyInfo,
  ProxyInfoMap,
  ProxyDetails,
  ProxyDetailsMap,
  ProxyInfoType,
} from '@/helpers/socksProxy/socksProxy.types';

const domainProxyInfoMap: ProxyInfoMap = {};
export const domainProxyDetailsMap: ProxyDetailsMap = {};

export const browserStorage = {
  getLocal: async (key: string) => {
    return await browser.storage.local.get(key);
  },
};

export async function getRandomSessionProxy(domain: string) {
  try {
    const { flatProxiesList } = await browserStorage.getLocal('flatProxiesList');
    const socksList: Array<SocksProxy> = JSON.parse(flatProxiesList);

    // Check if we've already assigned a proxy to this domain
    // Otherwise assign a random one
    if (!domainProxyInfoMap[domain]) {
      const randomIndex = Math.floor(Math.random() * socksList.length);
      const randomProxy = socksList[randomIndex];

      const proxyInfo: ProxyInfo = {
        host: randomProxy.proxyHost || defaultProxyHost,
        port: randomProxy.port,
        proxyDNS: true,
        type: ProxyInfoType.socks,
      };
      domainProxyInfoMap[domain] = proxyInfo;

      const proxyDetails: ProxyDetails = {
        socksEnabled: true,
        server: randomProxy.hostname,
        country: randomProxy.location.country,
        countryCode: randomProxy.location.countryCode,
        city: randomProxy.location.city,
        proxyDNS: baseConfig.proxyDNS,
      };
      domainProxyDetailsMap[domain] = proxyDetails;
    }

    // The session's choice outlives the list it was made from
    domainProxyInfoMap[domain] = refreshProxy(
      socksList,
      domainProxyInfoMap[domain],
      domainProxyDetailsMap[domain],
    );

    return domainProxyInfoMap[domain];
  } catch (e) {
    console.error(`Error determining proxy for ${domain}`, e);
    // Block all requests if something fails
    return { cancel: true };
  }
}
