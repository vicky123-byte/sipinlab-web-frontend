<script setup>
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'

defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: 'Konfirmasi' },
  message: { type: String, default: 'Apakah Anda yakin?' },
  confirmText: { type: String, default: 'Ya, lanjutkan' },
  cancelText: { type: String, default: 'Batal' },
  danger: { type: Boolean, default: true },
  loading: { type: Boolean, default: false },
})

defineEmits(['confirm', 'cancel'])
</script>

<template>
  <Teleport to="body">
    <div v-if="show" class="dialog-backdrop" @click.self="$emit('cancel')">
      <section
        class="dialog"
        role="alertdialog"
        aria-modal="true"
        :aria-label="title"
      >
        <div class="dialog-icon" :class="{ danger }">
          <AppIcon :name="danger ? 'alert' : 'check'" :size="24" />
        </div>

        <h2>{{ title }}</h2>
        <p>{{ message }}</p>

        <div class="dialog-actions">
          <BaseButton
            variant="secondary"
            :disabled="loading"
            @click="$emit('cancel')"
          >
            {{ cancelText }}
          </BaseButton>

          <BaseButton
            :variant="danger ? 'danger' : 'primary'"
            :loading="loading"
            @click="$emit('confirm')"
          >
            {{ confirmText }}
          </BaseButton>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgb(15 23 42 / 48%);
}
.dialog {
  width: min(420px, 100%);
  padding: 28px;
  border-radius: 18px;
  background: white;
  box-shadow: 0 20px 60px rgb(15 23 42 / 20%);
  text-align: center;
}
.dialog-icon {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: var(--color-primary-soft);
  color: var(--color-primary);
}
.dialog-icon.danger {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.dialog h2 {
  font-size: 19px;
  margin-bottom: 8px;
}
.dialog p {
  color: var(--color-text-muted);
  line-height: 1.6;
  margin: 0;
}
.dialog-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 24px;
}
</style>
