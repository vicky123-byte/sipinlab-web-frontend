<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const {
  needRefresh,
  offlineReady,
  updateServiceWorker
} = useRegisterSW()

const promptPasang = ref(null)

function tangkapPrompt(event) {
  event.preventDefault()
  promptPasang.value = event
}

function aplikasiTerpasang() {
  promptPasang.value = null
}

onMounted(() => {
  window.addEventListener('beforeinstallprompt', tangkapPrompt)
  window.addEventListener('appinstalled', aplikasiTerpasang)
})

onUnmounted(() => {
  window.removeEventListener('beforeinstallprompt', tangkapPrompt)
  window.removeEventListener('appinstalled', aplikasiTerpasang)
})

async function pasang() {
  if (!promptPasang.value) return
  promptPasang.value.prompt()
  await promptPasang.value.userChoice
  promptPasang.value = null
}

function tutup() {
  needRefresh.value = false
  offlineReady.value = false
}
</script>

<template>
  <div v-if="needRefresh || offlineReady" class="pwa-card" role="alert">
    <p v-if="needRefresh">Versi baru SIPINLAB tersedia.</p>
    <p v-else>Aplikasi siap digunakan saat offline.</p>
    <div class="actions">
      <BaseButton
        v-if="needRefresh"
        size="sm"
        @click="updateServiceWorker(true)"
      >
        Muat ulang
      </BaseButton>
      <BaseButton size="sm" variant="secondary" @click="tutup">
        Tutup
      </BaseButton>
    </div>
  </div>

  <button
    v-if="promptPasang"
    class="install-button"
    @click="pasang"
  >
    <AppIcon name="download" :size="18" />
    Pasang aplikasi
  </button>
</template>

<style scoped>
.pwa-card {
  position: fixed;
  left: var(--space-5);
  bottom: var(--space-5);
  z-index: 101;
  max-width: 320px;
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: 0 8px 24px rgb(15 23 42 / 15%);
}
.pwa-card p {
  margin: 0 0 var(--space-3);
  font-weight: 600;
}
.actions {
  display: flex;
  gap: var(--space-2);
}
.install-button {
  position: fixed;
  right: var(--space-5);
  bottom: var(--space-5);
  z-index: 99;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border: 0;
  border-radius: 999px;
  background: var(--color-primary);
  color: white;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 16px rgb(14 124 102 / 35%);
}
</style>
