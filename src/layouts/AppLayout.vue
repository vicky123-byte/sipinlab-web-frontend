
<script setup>
import { ref, computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppTopbar from '@/components/layout/AppTopbar.vue'

const route = useRoute()
const menuTerbuka = ref(false)

// Mengambil judul halaman dari route.matched
const breadcrumbs = computed(() =>
  route.matched
    .filter((item) => item.meta.title)
    .map((item) => ({
      title: item.meta.title,
      path: item.path,
    })),
)
</script>

<template>
  <div class="layout">
    <AppSidebar
      :open="menuTerbuka"
      @close="menuTerbuka = false"
    />

    <div
      v-if="menuTerbuka"
      class="backdrop"
      @click="menuTerbuka = false"
    ></div>

    <div class="main">
      <AppTopbar
        :title="route.meta.title"
        @toggle-menu="menuTerbuka = !menuTerbuka"
      />

      <!-- Breadcrumb -->
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <template
          v-for="(item, index) in breadcrumbs"
          :key="item.path"
        >
          <span
            v-if="index > 0"
            class="separator"
          >
            /
          </span>

          <span
            :class="{
              'breadcrumb-active': index === breadcrumbs.length - 1,
            }"
          >
            {{ item.title }}
          </span>
        </template>
      </nav>

      <main class="content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.main {
  margin-left: var(--sidebar-width);
  min-height: 100vh;
}

.breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: var(--space-3) var(--space-5) 0;
  color: var(--color-text-muted);
  font-size: 13px;
}

.separator {
  color: #a0a8b3;
}

.breadcrumb-active {
  color: var(--color-primary);
  font-weight: 600;
}

.content {
  padding: var(--space-5);
  max-width: 1200px;
}

.backdrop {
  display: none;
}

@media (max-width: 960px) {
  .main {
    margin-left: 0;
  }

  .backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgb(15 23 42 / 40%);
    z-index: 25;
  }

  .content {
    padding: var(--space-4);
  }

  .breadcrumb {
    padding: var(--space-3) var(--space-4) 0;
  }
}
</style>
