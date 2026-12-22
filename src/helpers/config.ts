/** Tells whether the request left through an IVPN server, and from where */
export const GEO_LOOKUP_URL = 'https://api.ivpn.net/v4/geo-lookup';

/** The public server list with each proxy's address */
export const STATS_API_URL = 'https://api.ivpn.net/v5/servers/stats';
/** The older public server list, used when the stats list can't be loaded. It holds no proxy addresses */
export const SERVERS_API_URL = 'https://api.ivpn.net/v5/servers.json';
