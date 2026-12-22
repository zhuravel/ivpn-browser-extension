<script lang="ts" setup>
import { computed } from 'vue';

import ConnectionCheck from '@/components/ConnectionCheck/ConnectionCheck.vue';
import PopupProxyPanel from '@/components/Proxy/PopupProxyPanel.vue';
import LocationDrawer from '@/components/LocationDrawer.vue';
import NotificationsCarousel from '@/components/NotificationsCarousel.vue';
import PopupHeader from '@/components/PopupHeader.vue';

import useRandomProxy from '@/composables/useRandomProxy';
import useSocksProxy from '@/composables/useSocksProxy';

const { randomProxyMode } = useRandomProxy();
const { globalProxyEnabled, currentHostProxyEnabled, currentHostExcluded } = useSocksProxy();

const isProxyInUse = computed(
  () =>
    !currentHostExcluded.value &&
    !!(randomProxyMode.value || currentHostProxyEnabled.value || globalProxyEnabled.value),
);
</script>

<template>
  <main class="w-[450px] m-3">
    <PopupHeader :isProxyInUse />
    <ConnectionCheck :isProxyInUse />
    <PopupProxyPanel />
    <LocationDrawer />
    <NotificationsCarousel />
    <p class="mt-3 mb-0 text-xs text-center opacity-60">
      Unofficial extension. Not affiliated with IVPN.
    </p>
  </main>
</template>
