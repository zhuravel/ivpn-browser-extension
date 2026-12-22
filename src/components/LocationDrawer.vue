<script lang="ts" setup>
import { watch } from 'vue';
import { NDrawer, NDrawerContent } from 'naive-ui';

import Location from '@/components/Location.vue';
import useLocations from '@/composables/useLocations';
import useSocksProxies from '@/composables/useSocksProxies';

const { showLocations } = useLocations();
const { getSocksProxies } = useSocksProxies();

watch(showLocations, (isOpen) => {
  if (isOpen) {
    void getSocksProxies();
  }
});
</script>

<template>
  <n-drawer v-model:show="showLocations" :width="400">
    <n-drawer-content title="Select proxy server location" closable>
      <Location />
    </n-drawer-content>
  </n-drawer>
</template>
