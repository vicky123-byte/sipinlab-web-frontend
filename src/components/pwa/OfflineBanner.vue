<script setup>
import { useOnlineStatus } from '@/composables/useOnlineStatus'
import AppIcon from '@/components/base/AppIcon.vue'

const { online } = useOnlineStatus()
</script>

<template>
  <div v-if="!online" class="offline-banner" role="status">
    <AppIcon name="wifiOff" :size="18" />
    Anda sedang offline. Data yang tampil mungkin berasal dari cache terakhir.
  </div>
</template>

<style scoped>
.offline-banner {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  background: var(--color-warning-soft);
  color: var(--color-warning);
  font-size: var(--font-size-sm);
  font-weight: 600;
  text-align: center;
}
</style>
