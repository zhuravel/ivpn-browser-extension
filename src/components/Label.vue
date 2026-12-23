<script lang="ts" setup>
defineProps<{ content: string }>();
</script>
<template>
  <span>{{ content }}</span>
</template>
<style scoped>
span {
  padding: 0.1rem 0.5rem;
  border-radius: 3px;
  background-color: var(--warning);
  color: var(--bg);
  font-size: 0.85rem;
}
</style>
