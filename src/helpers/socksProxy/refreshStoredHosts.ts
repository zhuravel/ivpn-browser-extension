import ipaddr from 'ipaddr.js';

import { getHistoryKey } from '@/composables/useProxyHistory/getHistoryKey';
import type { HistoryEntriesMap } from '@/composables/useProxyHistory/HistoryEntries.types';
import type { SocksProxy } from '@/helpers/socksProxy/socksProxies.types';
import type {
  ProxyDetails,
  ProxyDetailsMap,
  ProxyInfo,
  ProxyInfoMap,
} from '@/helpers/socksProxy/socksProxy.types';

/**
 * The host the list has for a server now. A server that left the list keeps its host, and an
 * address is never traded for a name (the fallback list holds only names).
 */
export const currentHost = (list: SocksProxy[], host: string, server?: string): string => {
  const next = list.find(({ hostname }) => hostname === server)?.proxyHost;

  if (!next || (ipaddr.isValid(host) && !ipaddr.isValid(next))) {
    return host;
  }
  return next;
};

export const refreshProxy = (list: SocksProxy[], proxy: ProxyInfo, details?: ProxyDetails) =>
  proxy.host ? { ...proxy, host: currentHost(list, proxy.host, details?.server) } : proxy;

export const refreshHostProxies = (
  list: SocksProxy[],
  proxies: ProxyInfoMap,
  details: ProxyDetailsMap,
): ProxyInfoMap =>
  Object.fromEntries(
    Object.entries(proxies).map(([domain, proxy]) => [
      domain,
      refreshProxy(list, proxy, details[domain]),
    ]),
  );

// The host is part of an entry's key, so entries move, and two of them can become one
export const refreshHistory = (
  list: SocksProxy[],
  history: HistoryEntriesMap,
): HistoryEntriesMap => {
  const refreshed: HistoryEntriesMap = {};

  for (const [key, entry] of Object.entries(history)) {
    const host = entry.proxyHost && currentHost(list, entry.proxyHost, entry.hostname);
    const next = host === entry.proxyHost ? entry : { ...entry, proxyHost: host };
    const nextKey = next === entry ? key : getHistoryKey(next);
    const other = refreshed[nextKey];

    refreshed[nextKey] = other
      ? {
          ...next,
          count: other.count + next.count,
          timestamp: Math.max(other.timestamp, next.timestamp),
        }
      : next;
  }

  return refreshed;
};
