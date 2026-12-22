import type { Connection, GeoLookupResponse } from '@/helpers/connCheck.types';
import { GEO_LOOKUP_URL } from '@/helpers/config';

export const connCheck = async (): Promise<Connection> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    const response = await fetch(GEO_LOOKUP_URL, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Unexpected status: ${response.status}`);
    }
    const data: GeoLookupResponse = await response.json();

    return {
      city: data.city,
      country: data.country,
      countryCode: data.country_code,
      ip: data.ip_address,
      provider: data.organization || data.isp,
      isIvpn: data.isIvpnServer === true,
    };
  } catch (error) {
    throw new Error('Connection check failed.', { cause: error });
  } finally {
    clearTimeout(timeoutId);
  }
};
