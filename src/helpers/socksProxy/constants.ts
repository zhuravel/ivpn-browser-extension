import { ProxyInfo } from '@/helpers/socksProxy/socksProxy.types';

export const proxyPort = 1080;

export const baseConfig: Partial<ProxyInfo> = {
  port: proxyPort,
  proxyDNS: true,
};

/** SOCKS5 proxy of the server the user is connected to (socks5.gw.ivpn.net) */
export const defaultProxyHost = '10.1.0.1';
