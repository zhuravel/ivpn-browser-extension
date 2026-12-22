export type Location = {
  city: string;
  country: string;
  countryCode: string;
  longitude: number;
  latitude: number;
};

export type SocksProxy = {
  /** Short server name shown to the user, e.g. "ar1" */
  hostname: string;
  /** What Firefox connects to: the proxy's IPv4 address, or its name when no address is known */
  proxyHost: string;
  /** Host name of the SOCKS5 proxy, e.g. "socks5.ar1.gw.ivpn.net" */
  proxyName?: string;
  port: number;
  location: Location;
};

/** The parts of https://api.ivpn.net/v5/servers.json that are used here */
export type ServersResponse = {
  wireguard: Array<{
    country_code: string;
    country: string;
    city: string;
    latitude: number;
    longitude: number;
    hosts: Array<{ dns_name?: string }>;
  }>;
};

/** The parts of https://api.ivpn.net/v5/servers/stats that are used here */
export type StatsResponse = {
  servers: Array<{
    is_active?: boolean;
    in_maintenance?: boolean;
    country_code: string;
    country: string;
    city: string;
    latitude: number;
    longitude: number;
    /** "<proxy name>:<internal IPv4>" */
    socks5?: string;
  }>;
};

export interface Servers {
  [country: string]: {
    [city: string]: SocksProxy[];
  };
}

export type City = {
  city: string;
  proxyList: SocksProxy[];
};

export type Country = {
  country: string;
  cities: City[];
};
