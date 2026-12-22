import { describe, expect, it } from 'vitest';

import {
  refreshHistory,
  refreshHostProxies,
  refreshProxy,
} from '@/helpers/socksProxy/refreshStoredHosts';
import type { SocksProxy } from '@/helpers/socksProxy/socksProxies.types';
import { ProxyInfoType } from '@/helpers/socksProxy/socksProxy.types';

const list = [{ hostname: 'ar1', proxyHost: '10.1.0.20' }] as SocksProxy[];
const proxy = (host: string) => ({ type: ProxyInfoType.socks, host, port: 1080 });
const details = (server: string) => ({ socksEnabled: true, server });

describe('refreshing stored hosts', () => {
  it.each(['10.1.0.10', 'socks5.ar1.gw.ivpn.net'])('should replace %s', (host) => {
    expect(refreshProxy(list, proxy(host), details('ar1'))).toEqual(proxy('10.1.0.20'));
  });

  it('should leave a server that is not in the list', () => {
    const proxies = { 'example.com': proxy('10.1.0.10'), 'example.org': proxy('10.1.0.11') };

    expect(
      refreshHostProxies(list, proxies, {
        'example.com': details('ar1'),
        'example.org': details('gone1'),
      }),
    ).toEqual({ 'example.com': proxy('10.1.0.20'), 'example.org': proxy('10.1.0.11') });
  });

  it('should not trade an address for a name', () => {
    const names = [{ hostname: 'ar1', proxyHost: 'socks5.ar1.gw.ivpn.net' }] as SocksProxy[];

    expect(refreshProxy(names, proxy('10.1.0.10'), details('ar1'))).toEqual(proxy('10.1.0.10'));
  });

  it('should leave an empty proxy empty', () => {
    const empty = {} as ReturnType<typeof proxy>;

    expect(refreshProxy(list, empty, undefined)).toEqual({});
  });

  it('should move history entries to the new host and merge duplicates', () => {
    const entry = { country: 'Argentina', countryCode: 'ar', city: 'BA', hostname: 'ar1' };

    const history = refreshHistory(list, {
      'Argentina,BA,ar1,10.1.0.10': { ...entry, proxyHost: '10.1.0.10', count: 2, timestamp: 5 },
      'Argentina,BA,ar1,10.1.0.20': { ...entry, proxyHost: '10.1.0.20', count: 1, timestamp: 9 },
    });

    expect(history).toEqual({
      'Argentina,BA,ar1,10.1.0.20': { ...entry, proxyHost: '10.1.0.20', count: 3, timestamp: 9 },
    });
  });
});
