import { describe, expect, it } from 'vitest';

import { toProxyList, toProxyListFromStats } from '@/helpers/socksProxy/toProxyList';

describe('toProxyList', () => {
  const location = {
    gateway: 'ar.wg.ivpn.net',
    country_code: 'AR',
    country: 'Argentina',
    city: 'Buenos Aires',
    latitude: -34.614,
    longitude: -58.371,
  };

  it('should build one proxy per host, named from dns_name', () => {
    const hosts = [
      { hostname: 'ar1.wg.ivpn.net', dns_name: 'ar1.gw.ivpn.net', host: '149.22.83.100' },
      { hostname: 'ar2.wg.ivpn.net', dns_name: 'ar2.gw.ivpn.net', host: '149.22.83.101' },
    ];

    const list = toProxyList({ wireguard: [{ ...location, hosts }] });

    expect(list).toHaveLength(2);
    expect(list[0]).toEqual({
      hostname: 'ar1',
      proxyHost: 'socks5.ar1.gw.ivpn.net',
      proxyName: 'socks5.ar1.gw.ivpn.net',
      port: 1080,
      location: {
        country: 'Argentina',
        countryCode: 'ar',
        city: 'Buenos Aires',
        latitude: -34.614,
        longitude: -58.371,
      },
    });
    expect(list[1].proxyHost).toBe('socks5.ar2.gw.ivpn.net');
  });

  it('should skip hosts without a dns_name', () => {
    expect(toProxyList({ wireguard: [{ ...location, hosts: [{}] }] })).toEqual([]);
  });
});

describe('toProxyListFromStats', () => {
  const server = {
    is_active: true,
    in_maintenance: false,
    country_code: 'AR',
    country: 'Argentina',
    city: 'Buenos Aires',
    latitude: -34.614,
    longitude: -58.371,
    socks5: 'socks5.ar1.gw.ivpn.net:10.1.75.77',
  };

  it('should take the address from the socks5 field', () => {
    expect(toProxyListFromStats({ servers: [server] })).toEqual([
      {
        hostname: 'ar1',
        proxyHost: '10.1.75.77',
        proxyName: 'socks5.ar1.gw.ivpn.net',
        port: 1080,
        location: {
          country: 'Argentina',
          countryCode: 'ar',
          city: 'Buenos Aires',
          latitude: -34.614,
          longitude: -58.371,
        },
      },
    ]);
  });

  it.each(['', ':', ':10.1.75', ':10.1.75.999', ':fd00::1'])(
    'should use the name when the address part is "%s"',
    (suffix) => {
      const socks5 = `socks5.ar1.gw.ivpn.net${suffix}`;

      const [proxy] = toProxyListFromStats({ servers: [{ ...server, socks5 }] });

      expect(proxy.proxyHost).toBe('socks5.ar1.gw.ivpn.net');
    },
  );

  it.each([
    { is_active: false },
    { is_active: undefined },
    { in_maintenance: true },
    { socks5: undefined },
    { socks5: '' },
    { socks5: ':10.1.75.77' },
  ])('should leave out a server with %o', (change) => {
    expect(toProxyListFromStats({ servers: [{ ...server, ...change }] })).toEqual([]);
  });
});
