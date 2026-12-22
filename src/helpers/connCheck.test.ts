import { afterEach, describe, expect, it, vi } from 'vitest';

import { connCheck } from '@/helpers/connCheck';
import { GEO_LOOKUP_URL } from '@/helpers/config';

const response = {
  ip_address: '192.0.2.1',
  isp: 'Example ISP',
  organization: 'Example Org',
  country: 'United States',
  country_code: 'US',
  city: 'New York',
};

const mockFetch = (body: object, ok = true) => {
  const fetch = vi.fn().mockResolvedValue({ ok, json: () => Promise.resolve(body) });
  vi.stubGlobal('fetch', fetch);
  return fetch;
};

describe('connCheck', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('should map an IVPN exit', async () => {
    const fetch = mockFetch({ ...response, isIvpnServer: true });

    expect(await connCheck()).toEqual({
      ip: '192.0.2.1',
      provider: 'Example Org',
      country: 'United States',
      countryCode: 'US',
      city: 'New York',
      isIvpn: true,
    });
    expect(fetch).toHaveBeenCalledWith(GEO_LOOKUP_URL, expect.anything());
  });

  it('should map a non-IVPN exit', async () => {
    mockFetch({ ...response, isIvpnServer: false });

    expect((await connCheck()).isIvpn).toBe(false);
  });

  it('should fail on an error status', async () => {
    mockFetch({}, false);

    await expect(connCheck()).rejects.toThrow('Connection check failed.');
  });
});
