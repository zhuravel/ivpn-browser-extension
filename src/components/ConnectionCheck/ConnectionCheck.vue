<script lang="ts" setup>
import { computed, inject } from 'vue';
import { NCard } from 'naive-ui';

import ConnectionDetails from '@/components/ConnectionCheck/ConnectionDetails.vue';
import ConnectionLocation from '@/components/ConnectionCheck/ConnectionLocation.vue';
import IconLabel from '@/components/IconLabel.vue';
import WebTRCDetails from '@/components/ConnectionCheck/WebTRCDetails.vue';

import { ConnectionKey, defaultConnection } from '@/composables/useConnection/useConnection';

defineProps<{ isProxyInUse: boolean }>();

const { isLoading, isError, connection } = inject(ConnectionKey, defaultConnection);
const isIvpn = computed(() => connection.value.isIvpn);
</script>

<template>
  <n-card :bordered="false" class="mb-2">
    <div v-if="isLoading || isError">
      <p>
        <IconLabel v-if="isLoading" text="Checking connection" type="spinner" />
        <IconLabel v-if="isError || (!isLoading && isProxyInUse && !isIvpn)" type="warning">
          Internet can't be reached. Make sure you're connected to the internet and IVPN, and that
          Firefox is not on IVPN's Split Tunnel bypass list, or disable the proxy.
          <a href="https://www.ivpn.net/knowledgebase/general/socks5-proxy-service/">
            About IVPN's SOCKS5 proxies
          </a>
        </IconLabel>
      </p>
    </div>

    <div v-else>
      <ConnectionLocation />
      <ConnectionDetails />
      <WebTRCDetails />
    </div>
  </n-card>
</template>
