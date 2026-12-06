<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAlatById } from '@/services/alatService'
import { getPeminjaman } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const props = defineProps({
  id: { type: [String, Number], required: true },
})

const router = useRouter()
const alat = ref(null)
const riwayat = ref([])
const loading = ref(true)
const galat = ref('')

async function muatDetail() {
  loading.value = true
  galat.value = ''

  try {
    const dataAlat = await getAlatById(props.id)

    alat.value = dataAlat

    const hasil = await getPeminjaman({
      search: dataAlat.kode,
      per_page: 100,
    })

    riwayat.value = (hasil.data || []).filter(
      (item) => String(item.alat?.id) === String(dataAlat.id),
    )
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

onMounted(muatDetail)
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Detail Alat</h1>
        <p>Informasi lengkap inventaris dan riwayat peminjaman.</p>
      </div>

      <div class="header-actions">
        <BaseButton variant="secondary" @click="router.push('/alat')">
          <AppIcon name="undo" :size="17" />
          Kembali
        </BaseButton>

        <BaseButton
          v-if="alat"
          @click="router.push(`/alat/${alat.id}/ubah`)"
        >
          <AppIcon name="edit" :size="17" />
          Ubah
        </BaseButton>
      </div>
    </div>

    <AlertMessage :message="galat" />

    <div v-if="loading" class="card loading">
      Memuat detail alat...
    </div>

    <template v-else-if="alat">
      <section class="card detail-card">
        <div class="detail-heading">
          <div>
            <span class="kode">{{ alat.kode }}</span>
            <h2>{{ alat.nama }}</h2>
            <p>{{ alat.kategori?.nama || 'Tanpa kategori' }}</p>
          </div>
          <StatusBadge :value="alat.kondisi" />
        </div>

        <div class="detail-grid">
          <div class="detail-item">
            <span>Merek</span>
            <strong>{{ alat.merek || '–' }}</strong>
          </div>
          <div class="detail-item">
            <span>Lokasi</span>
            <strong>{{ alat.lokasi || '–' }}</strong>
          </div>
          <div class="detail-item">
            <span>Jumlah total</span>
            <strong>{{ alat.jumlah_total }} unit</strong>
          </div>
          <div class="detail-item">
            <span>Jumlah tersedia</span>
            <strong>{{ alat.jumlah_tersedia }} unit</strong>
          </div>
          <div class="detail-item">
            <span>Sedang dipinjam</span>
            <strong>{{ Number(alat.jumlah_total) - Number(alat.jumlah_tersedia) }} unit</strong>
          </div>
          <div class="detail-item">
            <span>Terakhir diperbarui</span>
            <strong>{{ alat.updated_at ? new Date(alat.updated_at).toLocaleString('id-ID') : '–' }}</strong>
          </div>
        </div>

        <div class="keterangan">
          <span>Keterangan</span>
          <p>{{ alat.keterangan || 'Tidak ada keterangan.' }}</p>
        </div>
      </section>

      <section class="card history-card">
        <div class="section-heading">
          <div>
            <h2>Riwayat Peminjaman</h2>
            <p>Daftar transaksi peminjaman alat ini.</p>
          </div>
          <span class="history-count">{{ riwayat.length }} transaksi</span>
        </div>

        <div v-if="riwayat.length" class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Kode peminjaman</th>
                <th>Peminjam</th>
                <th>Jumlah</th>
                <th>Tanggal pinjam</th>
                <th>Rencana kembali</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in riwayat" :key="item.id">
                <td><code>{{ item.kode }}</code></td>
                <td>
                  <strong>{{ item.nama_peminjam }}</strong>
                  <div class="text-muted">{{ item.nim }}</div>
                </td>
                <td>{{ item.jumlah }} unit</td>
                <td>{{ formatTanggal(item.tanggal_pinjam) }}</td>
                <td>{{ formatTanggal(item.tanggal_kembali_rencana) }}</td>
                <td>
                  <StatusBadge :value="item.status" />
                  <span v-if="item.terlambat" class="late-label">Terlambat</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="empty-history">
          <AppIcon name="clipboard" :size="28" />
          <strong>Belum ada riwayat peminjaman</strong>
          <p>Transaksi peminjaman alat ini akan muncul di sini.</p>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.header-actions {
  display: flex;
  gap: 10px;
}
.detail-card,
.history-card {
  margin-bottom: 20px;
}
.detail-heading,
.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}
.detail-heading h2 {
  margin: 10px 0 4px;
  font-size: 23px;
}
.detail-heading p,
.section-heading p {
  color: var(--color-text-muted);
  margin: 0;
}
.kode {
  color: var(--color-primary);
  font-weight: 700;
}
.detail-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
  margin-top: 28px;
  padding: 24px 0;
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}
.detail-item,
.keterangan {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.detail-item span,
.keterangan span {
  color: var(--color-text-muted);
  font-size: 13px;
}
.keterangan {
  padding-top: 20px;
}
.keterangan p {
  margin: 0;
}
.section-heading {
  margin-bottom: 20px;
}
.section-heading h2 {
  margin: 0 0 5px;
  font-size: 18px;
}
.history-count {
  padding: 6px 10px;
  border-radius: 20px;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 13px;
  font-weight: 700;
}
.empty-history {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 36px 12px;
  color: var(--color-text-muted);
  text-align: center;
}
.empty-history strong {
  color: var(--color-text);
}
.empty-history p {
  margin: 0;
}
.late-label {
  display: block;
  color: var(--color-danger);
  font-size: 12px;
  margin-top: 4px;
}
.loading {
  padding: 30px;
  text-align: center;
}
@media (max-width: 760px) {
  .detail-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .header-actions {
    flex-wrap: wrap;
  }
}
</style>


