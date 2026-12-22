import ipaddr from 'ipaddr.js';

import { proxyPort } from '@/helpers/socksProxy/constants';
import {
  ServersResponse,
  SocksProxy,
  StatsResponse,
} from '@/helpers/socksProxy/socksProxies.types';

type ServerLocation = {
  country: string;
  country_code: string;
  city: string;
  latitude: number;
  longitude: number;
};

const toProxy = (
  { country, country_code, city, latitude, longitude }: ServerLocation,
  proxyName: string,
  address?: string,
): SocksProxy => ({
  hostname: proxyName.replace(/^socks5\./, '').replace('.gw.ivpn.net', ''),
  proxyHost: address ?? proxyName,
  proxyName,
  port: proxyPort,
  location: { country, countryCode: country_code.toLowerCase(), city, latitude, longitude },
});

// Only servers that are active and not in maintenance. That doesn't prove the proxy answers.
export const toProxyListFromStats = ({ servers }: StatsResponse): SocksProxy[] =>
  servers.flatMap((server) => {
    const [proxyName, address = ''] = server.socks5?.split(':') ?? [];
    if (server.is_active !== true || server.in_maintenance === true || !proxyName) {
      return [];
    }

    const isAddress = ipaddr.IPv4.isValidFourPartDecimal(address);
    return [toProxy(server, proxyName, isAddress ? address : undefined)];
  });

// The fallback list holds no proxy addresses. Each server's proxy is "socks5." + dns_name.
export const toProxyList = ({ wireguard }: ServersResponse): SocksProxy[] =>
  wireguard.flatMap((location) =>
    location.hosts.flatMap(({ dns_name }) =>
      dns_name ? [toProxy(location, `socks5.${dns_name}`)] : [],
    ),
  );
