import type { HistoryEntryDetails } from '@/composables/useProxyHistory/HistoryEntries.types';

export const getHistoryKey = ({ country, city, hostname, proxyHost }: HistoryEntryDetails) => {
  return [country, city, hostname, proxyHost].filter(Boolean).join(',');
};
