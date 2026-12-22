import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { initProxyListeners } from '@/helpers/proxyListeners';

const details = (countryCode: string, city: string, server: string) => ({
  socksEnabled: true,
  countryCode,
  city,
  country: countryCode,
  server,
  proxyDNS: true,
});
const sweden = details('se', 'Stockholm', 'se1');
const japan = details('jp', 'Tokyo', 'jp2');

const activeTab = { id: 1, url: 'https://example.com/' };
const setBadgeText = vi.fn();
const setTitle = vi.fn();
const onUpdated = vi.fn();
let storage: Record<string, unknown> = {};
let listener: (...args: unknown[]) => void;

// Mock implementations don't survive from one test to the next
const mockBrowser = () => {
  vi.mocked(browser.tabs.query).mockImplementation(() =>
    Promise.resolve([activeTab as browser.tabs.Tab]),
  );
  vi.mocked(browser.storage.local.get).mockImplementation((key) =>
    Promise.resolve({ [key as string]: JSON.stringify(storage[key as string]) }),
  );
};

const updateBackgroundTab = async (url: string) => {
  listener(2, {}, { id: 2, url });

  await vi.waitFor(() => expect(setBadgeText).toHaveBeenCalled());
  expect(setBadgeText).toHaveBeenCalledWith(expect.objectContaining({ tabId: 2 }));
  return { badge: setBadgeText.mock.calls[0][0].text, title: setTitle.mock.calls[0][0].title };
};

describe('badge of a tab updated in the background', () => {
  beforeAll(async () => {
    const event = () => ({ addListener: vi.fn(), removeListener: vi.fn() });
    Object.assign(browser, {
      permissions: {
        contains: vi.fn().mockResolvedValue(true),
        onAdded: event(),
        onRemoved: event(),
      },
      proxy: { onRequest: event() },
      browserAction: {
        setTitle,
        setBadgeText,
        setBadgeBackgroundColor: vi.fn(),
        setBadgeTextColor: vi.fn(),
      },
    });
    Object.assign(browser.tabs, {
      onActivated: event(),
      onUpdated: { addListener: onUpdated },
    });
    mockBrowser();
    storage = {
      excludedHosts: [],
      hostProxiesDetails: {},
      globalProxyDetails: {},
      randomProxyMode: false,
    };

    initProxyListeners();
    await vi.waitFor(() => expect(onUpdated).toHaveBeenCalled());
    await vi.waitFor(() => expect(setBadgeText).toHaveBeenCalled());
    [listener] = onUpdated.mock.calls[0];
  });

  beforeEach(() => {
    mockBrowser();
    setBadgeText.mockClear();
    setTitle.mockClear();
    storage = {
      excludedHosts: [],
      hostProxiesDetails: {},
      globalProxyDetails: sweden,
      randomProxyMode: false,
    };
  });

  it.each(['https://archive.org/', 'https://web.archive.org/'])(
    'should show the domain proxy of %s',
    async (url) => {
      storage.hostProxiesDetails = { 'archive.org': japan };

      const { badge, title } = await updateBackgroundTab(url);

      expect(badge).toBe('JP');
      expect(title).toContain('Server: jp2');
    },
  );

  it('should show the subdomain proxy over the domain proxy', async () => {
    storage.hostProxiesDetails = { 'archive.org': sweden, 'web.archive.org': japan };

    expect((await updateBackgroundTab('https://web.archive.org/')).badge).toBe('JP');
  });

  it('should show the all websites proxy when the active tab has its own', async () => {
    storage.hostProxiesDetails = { 'example.com': japan };

    const { badge, title } = await updateBackgroundTab('https://archive.org/');

    expect(badge).toBe('SE');
    expect(title).toContain('Server: se1');
  });

  it.each(['https://archive.org/', 'https://web.archive.org/'])(
    'should show that %s is never proxied',
    async (url) => {
      storage.excludedHosts = ['archive.org'];
      // Routing checks the exclusion of the domain before a proxy of the subdomain
      storage.hostProxiesDetails = { 'web.archive.org': japan };

      expect((await updateBackgroundTab(url)).badge).toBe('🚫');
    },
  );

  it('should show random mode', async () => {
    storage.randomProxyMode = true;

    expect((await updateBackgroundTab('https://archive.org/')).badge).toBe('🔀');
  });

  it('should show nothing without a proxy', async () => {
    storage.globalProxyDetails = {};

    const { badge, title } = await updateBackgroundTab('https://archive.org/');

    expect(badge).toBe('');
    expect(title).toBe('Proxy not in use');
  });
});
