<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getDashboard } from '@/services/dashboardService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import StatCard from '@/components/base/StatCard.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import EmptyState from '@/components/base/EmptyState.vue'

const auth = useAuthStore()
const data = ref(null)
const loading = ref(true)
const galat = ref('')

const maksKategori = computed(() =>
  Math.max(1, ...(data.value?.alat_per_kategori ?? []).map((k) => k.jumlah)),
)

onMounted(async () => {
  try {
    data.value = await getDashboard()
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="dashboard-page">
    <div class="page-header">
      <div>
        <h1>Selamat datang, {{ auth.user?.name?.split(' ')[0] || 'Pengguna' }}</h1>
        <p>Ringkasan kondisi laboratorium hari ini.</p>
      </div>
    </div>

    <AlertMessage :message="galat" />

    <div v-if="loading" class="loading-state">
      Memuat data dasbor...
    </div>

    <template v-if="data">
      <div class="stats">
        <StatCard
          label="Jenis alat"
          :value="data.total_alat ?? 0"
          icon="box"
        />
        <StatCard
          label="Unit tersedia"
          :value="data.unit_tersedia ?? 0"
          icon="check"
          tone="success"
          :note="`dari ${data.total_unit ?? 0} unit`"
        />
        <StatCard
          label="Sedang dipinjam"
          :value="data.peminjaman_aktif ?? 0"
          icon="clipboard"
          tone="warning"
        />
        <StatCard
          label="Terlambat"
          :value="data.terlambat ?? 0"
          icon="alert"
          tone="danger"
        />
      </div>

      <div class="dashboard-grid">
        <section class="card">
          <h3 class="card-title">Jenis alat per kategori</h3>

          <EmptyState
            v-if="!data.alat_per_kategori?.length"
            message="Belum ada data kategori alat."
          />

          <div
            v-for="kategori in data.alat_per_kategori || []"
            :key="kategori.nama"
            class="bar-row"
          >
            <span class="bar-label">{{ kategori.nama }}</span>
            <div class="bar-track">
              <div
                class="bar-fill"
                :style="{ width: `${(kategori.jumlah / maksKategori) * 100}%` }"
              ></div>
            </div>
            <span class="bar-value">{{ kategori.jumlah }}</span>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h3 class="card-title">Peminjaman terbaru</h3>
            <RouterLink to="/peminjaman">Lihat semua</RouterLink>
          </div>

          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>Peminjam</th>
                  <th>Alat</th>
                  <th>Kembali</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="p in data.peminjaman_terbaru || []"
                  :key="p.id"
                >
                  <td>{{ p.nama_peminjam }}</td>
                  <td>{{ p.alat?.nama || '–' }} ({{ p.jumlah }})</td>
                  <td>{{ formatTanggal(p.tanggal_kembali_rencana) }}</td>
                  <td>
                    <StatusBadge
                      :value="p.terlambat ? 'terlambat' : p.status"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <EmptyState
            v-if="!data.peminjaman_terbaru?.length"
            message="Belum ada data peminjaman."
          />
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.loading-state {
  padding: var(--space-5);
  color: var(--color-text-muted);
}
.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}
.dashboard-grid {
  display: grid;
  grid-template-columns: 2fr 3fr;
  gap: var(--space-4);
}
.dashboard-grid > * {
  min-width: 0;
}
.card-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-2);
}
.bar-row {
  display: grid;
  grid-template-columns: minmax(75px, 100px) 1fr 32px;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-3);
}
.bar-label {
  font-weight: 500;
}
.bar-track {
  height: 10px;
  background: var(--color-bg);
  border-radius: 999px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  background: var(--color-primary);
  border-radius: 999px;
}
.bar-value {
  text-align: right;
  font-weight: 600;
}
@media (max-width: 1100px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 520px) {
  .stats {
    grid-template-columns: 1fr;
  }
}
</style>
