import { computed, ref } from 'vue';

import useStore from '@/composables/useStore';

import { SERVERS_API_URL, STATS_API_URL } from '@/helpers/config';

import { groupByCountryAndCity } from '@/helpers/socksProxy/groupByCountryAndCity';
import { sortProxiesByCountryAndCity } from '@/helpers/socksProxy/sortProxiesByCountryAndCity';
import {
  refreshHistory,
  refreshHostProxies,
  refreshProxy,
} from '@/helpers/socksProxy/refreshStoredHosts';
import { toProxyList, toProxyListFromStats } from '@/helpers/socksProxy/toProxyList';
import {
  ServersResponse,
  SocksProxy,
  StatsResponse,
} from '@/helpers/socksProxy/socksProxies.types';

const FETCHED_AT_KEY = 'flatProxiesListFetchedAt';
const MAX_LIST_AGE = 24 * 60 * 60 * 1000;
const NETWORK_ERROR = `The proxy list couldn't be loaded. Please try again later.`;

const {
  flatProxiesList,
  globalProxy,
  globalProxyDetails,
  historyEntries,
  hostProxies,
  hostProxiesDetails,
} = useStore();
const query = ref('');
const isLoading = ref(false);
const isError = ref(false);
const error = ref('');

const clearFilter = () => {
  query.value = '';
};

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(NETWORK_ERROR);
  }
  return response.json();
};

// The stats list holds the proxies' addresses; servers.json only lets us build their names
const fetchProxyList = async (): Promise<SocksProxy[]> => {
  try {
    const list = toProxyListFromStats(await fetchJson<StatsResponse>(STATS_API_URL));
    if (list.length) {
      return list;
    }
  } catch (e) {
    console.log(e);
  }
  const list = toProxyList(await fetchJson<ServersResponse>(SERVERS_API_URL));
  if (!list.length) {
    throw new Error(NETWORK_ERROR);
  }
  return list;
};

// Stored proxies keep their own copy of the host. Storage is read directly because the refs
// may not be restored yet; assigning them then updates both.
const refreshStoredProxyHosts = async (list: SocksProxy[]) => {
  const stored = await browser.storage.local.get([
    'globalProxy',
    'globalProxyDetails',
    'historyEntries',
    'hostProxies',
    'hostProxiesDetails',
  ]);
  const read = (key: string) => (stored?.[key] ? JSON.parse(stored[key]) : undefined);

  const global = read('globalProxy');
  if (global) {
    globalProxy.value = refreshProxy(
      list,
      global,
      read('globalProxyDetails') ?? globalProxyDetails.value,
    );
  }
  const hosts = read('hostProxies');
  if (hosts) {
    const details = read('hostProxiesDetails') ?? hostProxiesDetails.value;
    hostProxies.value = refreshHostProxies(list, hosts, details);
  }
  const history = read('historyEntries');
  if (history) {
    historyEntries.value = refreshHistory(list, history);
  }
};

const fetchSocksProxies = async () => {
  isLoading.value = true;
  isError.value = false;
  error.value = '';

  try {
    const list = await fetchProxyList();
    flatProxiesList.value = list;
    await browser.storage.local.set({ [FETCHED_AT_KEY]: Date.now() });
    // A stored proxy that can't be refreshed is no reason to hide the list
    await refreshStoredProxyHosts(list).catch((e) => console.log(e));
  } catch (e: unknown) {
    isError.value = true;

    if (e instanceof Error) {
      if (e.message.includes('NetworkError')) {
        error.value = NETWORK_ERROR;
      } else {
        error.value = e.message;
      }
    } else {
      error.value = `An unknown error occurred: ${e}`;
    }
    console.log(e);
  } finally {
    isLoading.value = false;
  }
};

let pendingRequest: Promise<void> | undefined;

// Callers that overlap share one request
const getSocksProxies = () => {
  pendingRequest ??= fetchSocksProxies().finally(() => {
    pendingRequest = undefined;
  });
  return pendingRequest;
};

const loadSocksProxiesIfStale = async () => {
  // Read storage itself: the ref is still empty until it has been restored
  const { flatProxiesList: stored, [FETCHED_AT_KEY]: fetchedAt } = await browser.storage.local.get([
    'flatProxiesList',
    FETCHED_AT_KEY,
  ]);
  // A list without a time is old, and so is one from the future (the clock was changed)
  const isFresh = Math.abs(Date.now() - fetchedAt) <= MAX_LIST_AGE;

  if (!stored || !JSON.parse(stored).length || !isFresh) {
    await getSocksProxies();
  }
};

const queryLower = computed(() => query.value?.toLowerCase() ?? '');
const filteredData = computed(() =>
  flatProxiesList.value.filter((socksProxy) => {
    const q = queryLower.value;
    if (!q) return true;

    const country = socksProxy.location.country?.toLowerCase();
    const city = socksProxy.location.city?.toLowerCase();
    const hostname = socksProxy.hostname?.toLowerCase();

    return country?.includes(q) || city?.includes(q) || hostname?.includes(q);
  }),
);

const filteredProxies = computed(() =>
  sortProxiesByCountryAndCity(groupByCountryAndCity(filteredData.value)),
);

const useSocksProxies = () => {
  return {
    clearFilter,
    filteredProxies,
    getSocksProxies,
    loadSocksProxiesIfStale,
    query,
    isLoading,
    isError,
    error,
  };
};

export default useSocksProxies;
