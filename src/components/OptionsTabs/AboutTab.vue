<script setup lang="ts">
import { NCard, NTag } from 'naive-ui';

import FeGithub from '@/components/Icons/FeGithub.vue';
import FeInfo from '@/components/Icons/FeInfo.vue';

import { version } from '@/helpers/browserExtension';
</script>

<template>
  <div class="flex items-center p-3 pb-1">
    <n-tag round :bordered="false" type="info" class="mr-4">
      {{ version }}
      <template #icon>
        <FeInfo />
      </template>
    </n-tag>
    <n-tag round :bordered="false" type="info">
      <a href="https://github.com/zhuravel/ivpn-browser-extension"> Source code </a>
      <template #icon>
        <FeGithub />
      </template>
    </n-tag>
  </div>

  <n-card class="mt-4">
    <p class="mb-4">
      This is an unofficial extension. It is not affiliated with, endorsed by or supported by IVPN.
      IVPN is a trademark of its owner.
    </p>
    <p class="mb-4">
      This program is licensed GPL v3+ and is a modified version of the
      <a href="https://github.com/mullvad/browser-extension">Mullvad Browser Extension</a> by
      Mullvad VPN AB, modified in December 2026 to work with IVPN.
    </p>
    <p class="mb-4">
      <a href="https://www.ivpn.net/knowledgebase/general/socks5-proxy-service/">
        About IVPN's SOCKS5 proxies
      </a>
    </p>
    <p>
      The program as a whole is licensed
      <a href="https://www.gnu.org/licenses/gpl-3.0.html">GPLv3+</a>, except for the parts specified
      below:
    </p>

    <ul list="disc inside" class="py-2">
      <li>
        Open Sans -
        <a href="http://www.apache.org/licenses/LICENSE-2.0">Apache License, Version 2.0</a>
      </li>
      <li>
        Source Sans Pro -
        <a href="https://scripts.sil.org/cms/scripts/page.php?site_id=nrsi&id=OFL">
          Open Font License
        </a>
      </li>
      <li>
        Feather Icon -
        <a href="https://github.com/feathericon/feathericon/blob/master/LICENSE"> MIT </a>
      </li>
    </ul>
    <p>Third party extensions logos are the property of their respective owners.</p>
  </n-card>
</template>

<style scoped>
a {
  color: var(--accent);
  text-decoration: underline;
}
</style>
