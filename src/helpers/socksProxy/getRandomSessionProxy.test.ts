import { describe, expect, it, vi } from 'vitest';

import { browserStorage, getRandomSessionProxy } from '@/helpers/socksProxy/getRandomSessionProxy';

const stored = (proxyHost: string) =>
  JSON.stringify([
    { hostname: 'ar1', proxyHost, port: 1080, location: { country: 'Argentina', city: 'BA' } },
  ]);

describe('getRandomSessionProxy', () => {
  it('should follow the address of the server chosen for the session', async () => {
    const getLocal = vi.spyOn(browserStorage, 'getLocal');

    getLocal.mockResolvedValue({ flatProxiesList: stored('10.1.0.10') });
    expect(await getRandomSessionProxy('example.com')).toMatchObject({ host: '10.1.0.10' });

    getLocal.mockResolvedValue({ flatProxiesList: stored('10.1.0.20') });
    expect(await getRandomSessionProxy('example.com')).toMatchObject({ host: '10.1.0.20' });
  });
});
