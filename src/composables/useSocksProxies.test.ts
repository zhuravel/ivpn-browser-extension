import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import useSocksProxies from '@/composables/useSocksProxies';
import useStore from '@/composables/useStore';

vi.mock('@/composables/useStore', async () => {
  const { ref } = await import('vue');
  const store = {
    flatProxiesList: ref([]),
    globalProxy: ref({}),
    globalProxyDetails: ref({}),
    historyEntries: ref({}),
    hostProxies: ref({}),
    hostProxiesDetails: ref({}),
  };
  return { default: () => store };
});

const { loadSocksProxiesIfStale, getSocksProxies } = useSocksProxies();

const fetchMock = vi.fn();

const json = (body: object, ok = true) => ({ ok, json: () => Promise.resolve(body) });
const location = { country_code: 'AR', country: 'Argentina', city: 'BA' };
const stats = {
  servers: [{ ...location, is_active: true, socks5: 'socks5.ar1.gw.ivpn.net:10.1.0.20' }],
};
const servers = { wireguard: [{ ...location, hosts: [{ dns_name: 'ar1.gw.ivpn.net' }] }] };

const HOUR = 60 * 60 * 1000;

const stored = (flatProxiesList?: string, flatProxiesListFetchedAt?: number) =>
  vi
    .mocked(browser.storage.local.get)
    .mockImplementation(() => Promise.resolve({ flatProxiesList, flatProxiesListFetchedAt }));

describe('useSocksProxies loading', () => {
  const { flatProxiesList } = useStore();
  const list = '[{"hostname":"ar1"}]';

  beforeEach(() => {
    vi.useFakeTimers({ now: 100 * HOUR });
    vi.mocked(browser.storage.local.set).mockClear();
    fetchMock.mockReset().mockResolvedValue(json(stats));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => vi.useRealTimers());

  it.each([undefined, '[]'])('should fetch when the stored list is %s', async (value) => {
    stored(value, Date.now());

    await loadSocksProxiesIfStale();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(browser.storage.local.set).toHaveBeenCalledWith({
      flatProxiesListFetchedAt: 100 * HOUR,
    });
  });

  it('should not fetch when the list is fresh', async () => {
    stored(list, Date.now() - 23 * HOUR);

    await loadSocksProxiesIfStale();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['is older than 24 hours', 75 * HOUR],
    ['has no time', undefined],
    ['has a time far in the future', 200 * HOUR],
  ])('should fetch when the list %s', async (_, fetchedAt) => {
    stored(list, fetchedAt);

    await loadSocksProxiesIfStale();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['both requests fail', () => Promise.reject(new Error('NetworkError'))],
    ['both lists are empty', () => Promise.resolve(json({ servers: [], wireguard: [] }))],
  ])('should keep the old list and time when %s', async (_, answer) => {
    stored(list, 0);
    const old = [{ hostname: 'old1' }] as typeof flatProxiesList.value;
    flatProxiesList.value = old;
    fetchMock.mockImplementation(answer);

    await expect(loadSocksProxiesIfStale()).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(flatProxiesList.value).toEqual(old);
    expect(browser.storage.local.set).not.toHaveBeenCalled();
  });

  it('should share one request between overlapping calls', async () => {
    await Promise.all([getSocksProxies(), getSocksProxies()]);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await getSocksProxies();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('useSocksProxies sources', () => {
  const { flatProxiesList, globalProxy, hostProxies, historyEntries } = useStore();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.mocked(browser.storage.local.get).mockImplementation(() => Promise.resolve({}));
  });

  it('should only ask for the stats when they are usable', async () => {
    fetchMock.mockResolvedValue(json(stats));

    await getSocksProxies();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('https://api.ivpn.net/v5/servers/stats');
    expect(flatProxiesList.value[0].proxyHost).toBe('10.1.0.20');
  });

  it.each([
    ['fails', () => Promise.reject(new Error('NetworkError'))],
    ['is not ok', () => Promise.resolve(json(stats, false))],
    ['is empty', () => Promise.resolve(json({ servers: [] }))],
    ['has another shape', () => Promise.resolve(json({}))],
  ])('should fall back to servers.json when the stats request %s', async (_, answer) => {
    fetchMock.mockImplementationOnce(answer).mockResolvedValueOnce(json(servers));

    await getSocksProxies();

    expect(fetchMock).toHaveBeenLastCalledWith('https://api.ivpn.net/v5/servers.json');
    expect(flatProxiesList.value[0].proxyHost).toBe('socks5.ar1.gw.ivpn.net');
  });

  it('should bring every stored host up to date', async () => {
    const proxy = { type: 'socks', host: 'socks5.ar1.gw.ivpn.net', port: 1080 };
    const details = { socksEnabled: true, server: 'ar1' };
    const entry = { ...location, hostname: 'ar1', proxyHost: '10.1.0.10', count: 1, timestamp: 1 };
    const values: Record<string, object> = {
      globalProxy: proxy,
      globalProxyDetails: details,
      hostProxies: { 'example.com': proxy },
      hostProxiesDetails: { 'example.com': details },
      historyEntries: { old: entry },
    };
    vi.mocked(browser.storage.local.get).mockImplementation(() =>
      Promise.resolve(
        Object.fromEntries(Object.entries(values).map(([k, v]) => [k, JSON.stringify(v)])),
      ),
    );
    fetchMock.mockResolvedValue(json(stats));

    await getSocksProxies();

    expect(globalProxy.value.host).toBe('10.1.0.20');
    expect(hostProxies.value['example.com'].host).toBe('10.1.0.20');
    expect(Object.values(historyEntries.value)[0].proxyHost).toBe('10.1.0.20');
  });
});
