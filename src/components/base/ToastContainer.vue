<script setup>
import { useToastStore } from '@/stores/toast'
import AppIcon from '@/components/base/AppIcon.vue'

const toast = useToastStore()
</script>

<template>
  <div class="toast-container" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div
        v-for="item in toast.items"
        :key="item.id"
        class="toast-item"
        :class="`toast-${item.type}`"
        role="status"
      >
        <AppIcon
          :name="item.type === 'success' ? 'check' : 'alert'"
          :size="19"
        />
        <span>{{ item.message }}</span>
        <button
          class="toast-close"
          type="button"
          aria-label="Tutup notifikasi"
          @click="toast.hapus(item.id)"
        >
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-container {
  position: fixed;
  top: 80px;
  right: 24px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(380px, calc(100vw - 32px));
}
.toast-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 8px 28px rgb(15 23 42 / 14%);
  border: 1px solid var(--color-border);
  font-weight: 600;
}
.toast-success {
  color: var(--color-success);
  border-left: 4px solid var(--color-success);
}
.toast-danger {
  color: var(--color-danger);
  border-left: 4px solid var(--color-danger);
}
.toast-info {
  color: var(--color-info);
  border-left: 4px solid var(--color-info);
}
.toast-close {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 22px;
  cursor: pointer;
}
.toast-enter-active,
.toast-leave-active,
.toast-move {
  transition: all 0.2s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
