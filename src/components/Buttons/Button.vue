<script lang="ts" setup>
import { computed } from 'vue';

type Props = {
  color?: string;
  textColor?: string;
  href?: string;
  size?: 'small' | 'medium' | 'large';
  whitespace?: 'nowrap' | 'normal';
};

// In Vue 3.5 and above, variables destructured from the return value of defineProps are reactive.
const {
  href = undefined,
  color = undefined,
  textColor = undefined,
  size = undefined,
  whitespace = 'nowrap',
} = defineProps<Props>();

const type = computed(() => {
  if (href) {
    return 'a';
  }
  return 'button';
});

const classes = computed(() => {
  let colors = '';
  let sizeClass = '';

  if (color) {
    colors = `bg-${color} text-${textColor || 'white'}`;
  }

  if (size) {
    sizeClass = `btn-${size}`;
  }

  return `whitespace-${whitespace} ${colors} ${sizeClass}`;
});
</script>

<template>
  <component :is="type" :href="href" class="btn" :class="classes">
    <slot></slot>
  </component>
</template>

<style scoped>
.btn {
  background-color: var(--accent);
  padding: 0.5rem 1rem;
  color: var(--bg);
  border-radius: 0.25rem;
}

.btn:focus,
.btn:active {
  outline: none;
}

.btn:focus-visible {
  outline: 2px solid var(--accent-light);
  outline-offset: 2px;
}

.btn:not(:disabled):focus,
.btn:not(:disabled):hover {
  background-color: var(--accent-hover);
}

.n-button-group .btn:not(:first-child) {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

.n-button-group .btn:not(:last-child) {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.n-button-group .btn:not(:first-child, :last-child) {
  border-radius: 0;
}

/* Neutral */
.bg-white {
  background-color: var(--surface-hover);
  color: var(--text);
}

.bg-white:not(:disabled):focus,
.bg-white:not(:disabled):hover {
  background-color: var(--surface-active);
}

.bg-success {
  background-color: var(--success);
  color: var(--bg);
}

.bg-error {
  background-color: var(--error);
  color: var(--bg);
}

.bg-success:not(:disabled):focus,
.bg-success:not(:disabled):hover {
  background-color: var(--success-hover);
}

.bg-error:not(:disabled):focus,
.bg-error:not(:disabled):hover {
  background-color: var(--error-hover);
}

.btn-small {
  padding: 0.25rem 0.5rem;
  font-size: 0.875rem;
}

.btn-medium {
  padding: 0.5rem 1rem;
  font-size: 1rem;
}

.btn-large {
  padding: 0.75rem 1.5rem;
  font-size: 1.125rem;
}
</style>
