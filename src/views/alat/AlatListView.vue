<script setup>
import { onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getAlat, deleteAlat } from '@/services/alatService'
import { getKategori } from '@/services/kategoriService'
import { pesanGalat } from '@/utils/errors'
import { opsiKondisi } from '@/utils/format'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const toast = useToastStore()

const daftarAlat = ref([])
const meta = ref({
  current_page: 1,
  last_page: 1,
  from: 0,
  to: 0,
  total: 0,
})
const opsiKategori = ref([])
const loading = ref(false)
const galat = ref('')
const targetHapus = ref(null)
const dialogHapus = ref(false)
const menghapus = ref(false)

const filter = reactive({
  search: String(route.query.search || ''),
  kategori_id: String(route.query.kategori_id || ''),
  kondisi: String(route.query.kondisi || ''),
  page: Math.max(1, Number(route.query.page) || 1),
})

let penunda = null
let nomorPermintaan = 0

async function muatAlat() {
  const permintaanIni = ++nomorPermintaan
  loading.value = true
  galat.value = ''

  try {
    const params = {
      search: filter.search,
      kategori_id: filter.kategori_id,
      kondisi: filter.kondisi,
      page: filter.page,
      per_page: 8,
    }

    Object.keys(params).forEach((key) => {
      if (params[key] === '') delete params[key]
    })

    const hasil = await getAlat(params)

    if (permintaanIni !== nomorPermintaan) return

    daftarAlat.value = hasil.data || []
    meta.value = hasil.meta || {
      current_page: 1,
      last_page: 1,
      from: 0,
      to: 0,
      total: 0,
    }
  } catch (error) {
    if (permintaanIni === nomorPermintaan) {
      galat.value = pesanGalat(error)
      daftarAlat.value = []
    }
  } finally {
    if (permintaanIni === nomorPermintaan) loading.value = false
  }
}

async function muatKategori() {
  try {
    const kategori = await getKategori()
    opsiKategori.value = (kategori || []).map((item) => ({
      value: String(item.id),
      label: item.nama,
    }))
  } catch (error) {
    galat.value = pesanGalat(error)
  }
}

function simpanKeURL() {
  const query = {}

  if (filter.search) query.search = filter.search
  if (filter.kategori_id) query.kategori_id = filter.kategori_id
  if (filter.kondisi) query.kondisi = filter.kondisi
  if (filter.page > 1) query.page = String(filter.page)

  router.replace({ query })
}

function jadwalkanPencarian() {
  clearTimeout(penunda)
  penunda = setTimeout(() => {
    filter.page = 1
    simpanKeURL()
    muatAlat()
  }, 400)
}

watch(() => filter.search, jadwalkanPencarian)

watch(() => filter.kategori_id, () => {
  filter.page = 1
  simpanKeURL()
  muatAlat()
})

watch(() => filter.kondisi, () => {
  filter.page = 1
  simpanKeURL()
  muatAlat()
})

function gantiHalaman(halaman) {
  filter.page = halaman
  simpanKeURL()
  muatAlat()
}

function bukaHapus(alat) {
  targetHapus.value = alat
  dialogHapus.value = true
}

function batalHapus() {
  if (menghapus.value) return
  dialogHapus.value = false
  targetHapus.value = null
}

async function konfirmasiHapus() {
  if (!targetHapus.value) return

  menghapus.value = true

  try {
    const hasil = await deleteAlat(targetHapus.value.id)
    toast.success(hasil.message || 'Alat berhasil dihapus.')
    dialogHapus.value = false
    targetHapus.value = null

    if (daftarAlat.value.length === 1 && filter.page > 1) {
      filter.page--
      simpanKeURL()
    }

    await muatAlat()
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    menghapus.value = false
  }
}

onMounted(() => {
  muatAlat()
  muatKategori()
})

onUnmounted(() => clearTimeout(penunda))
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Data Alat</h1>
        <p>Kelola inventaris alat laboratorium.</p>
      </div>

      <BaseButton @click="router.push('/alat/tambah')">
        <AppIcon name="plus" :size="18" />
        Tambah Alat
      </BaseButton>
    </div>

    <section class="card">
      <div class="toolbar">
        <BaseInput
          v-model="filter.search"
          placeholder="Cari nama, kode, atau merek..."
        />

        <BaseSelect
          v-model="filter.kategori_id"
          :options="opsiKategori"
          placeholder="Semua kategori"
        />

        <BaseSelect
          v-model="filter.kondisi"
          :options="opsiKondisi"
          placeholder="Semua kondisi"
        />
      </div>

      <AlertMessage :message="galat" />

      <div v-if="loading && daftarAlat.length === 0" class="loading-state">
        Memuat data alat...
      </div>

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama alat</th>
              <th>Kategori</th>
              <th>Lokasi</th>
              <th class="text-right">Tersedia</th>
              <th>Kondisi</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody :class="{ memuat: loading }">
            <tr v-for="alat in daftarAlat" :key="alat.id">
              <td><code>{{ alat.kode }}</code></td>
              <td>
                <strong>{{ alat.nama }}</strong>
                <div class="text-muted">{{ alat.merek }}</div>
              </td>
              <td>{{ alat.kategori?.nama || '–' }}</td>
              <td>{{ alat.lokasi || '–' }}</td>
              <td class="text-right">
                <strong :class="{ 'stok-habis': Number(alat.jumlah_tersedia) === 0 }">
                  {{ alat.jumlah_tersedia }}
                </strong>
                <span class="text-muted"> / {{ alat.jumlah_total }}</span>
              </td>
              <td><StatusBadge :value="alat.kondisi" /></td>
              <td>
                <div class="aksi">
                  <BaseButton
                    variant="ghost"
                    size="sm"
                    title="Detail"
                    @click="router.push(`/alat/${alat.id}`)"
                  >
                    <AppIcon name="search" :size="16" />
                  </BaseButton>

                  <BaseButton
                    variant="ghost"
                    size="sm"
                    title="Ubah"
                    @click="router.push(`/alat/${alat.id}/ubah`)"
                  >
                    <AppIcon name="edit" :size="16" />
                  </BaseButton>

                  <BaseButton
                    v-if="auth.isAdmin"
                    variant="danger"
                    size="sm"
                    title="Hapus"
                    @click="bukaHapus(alat)"
                  >
                    <AppIcon name="trash" :size="16" />
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <EmptyState
        v-if="!loading && !galat && daftarAlat.length === 0"
        message="Coba ubah kata kunci atau filter pencarian."
      />

      <PaginationBar :meta="meta" @change="gantiHalaman" />
    </section>

    <ConfirmDialog
      :show="dialogHapus"
      title="Hapus alat?"
      :message="`Apakah Anda yakin ingin menghapus ${targetHapus?.nama || 'alat ini'}? Tindakan ini tidak dapat dibatalkan.`"
      confirm-text="Ya, hapus"
      :loading="menghapus"
      @confirm="konfirmasiHapus"
      @cancel="batalHapus"
    />
  </div>
</template>

<style scoped>
.toolbar {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}
.memuat {
  opacity: 0.5;
}
.loading-state {
  padding: var(--space-3);
  color: var(--color-text-muted);
}
code {
  font-size: var(--font-size-xs);
  background: var(--color-bg);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}
.stok-habis {
  color: var(--color-danger);
}
.aksi {
  display: flex;
  align-items: center;
  gap: 4px;
}
@media (max-width: 760px) {
  .toolbar {
    grid-template-columns: 1fr;
  }
}
</style>
