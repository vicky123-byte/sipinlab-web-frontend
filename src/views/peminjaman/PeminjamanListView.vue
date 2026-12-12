<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useToastStore } from '@/stores/toast'
import {
  getPeminjaman,
  kembalikanPeminjaman,
} from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'

import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const router = useRouter()
const toast = useToastStore()

const tabs = [
  { label: 'Semua', value: '' },
  { label: 'Dipinjam', value: 'dipinjam' },
  { label: 'Terlambat', value: 'terlambat' },
  { label: 'Dikembalikan', value: 'dikembalikan' },
]

const daftar = ref([])
const meta = ref(null)
const loading = ref(false)
const error = ref('')
const prosesId = ref(null)
const pencarian = ref('')
const dialogKembali = ref(false)
const peminjamanDipilih = ref(null)

const filter = reactive({
  status: '',
  search: '',
  page: 1,
})

async function muat() {
  loading.value = true
  error.value = ''

  try {
    const hasil = await getPeminjaman({
      ...filter,
      per_page: 8,
    })

    daftar.value = hasil.data ?? []
    meta.value = hasil.meta ?? null
  } catch (err) {
    error.value = pesanGalat(err)
  } finally {
    loading.value = false
  }
}

function pilihTab(status) {
  filter.status = status
  filter.page = 1
  muat()
}

let timerPencarian

watch(pencarian, (nilai) => {
  clearTimeout(timerPencarian)

  timerPencarian = setTimeout(() => {
    filter.search = nilai
    filter.page = 1
    muat()
  }, 400)
})

function ubahHalaman(halaman) {
  filter.page = halaman
  muat()
}

function bukaKonfirmasi(peminjaman) {
  peminjamanDipilih.value = peminjaman
  dialogKembali.value = true
}

function tutupKonfirmasi() {
  if (prosesId.value !== null) return

  dialogKembali.value = false
  peminjamanDipilih.value = null
}

async function konfirmasiKembali() {
  if (!peminjamanDipilih.value) return

  const id = peminjamanDipilih.value.id
  prosesId.value = id

  try {
    const hasil = await kembalikanPeminjaman(id)

    toast.success(hasil.message || 'Alat berhasil dikembalikan.')
    dialogKembali.value = false
    peminjamanDipilih.value = null

    await muat()
  } catch (err) {
    toast.error(pesanGalat(err))
  } finally {
    prosesId.value = null
  }
}

function namaPeminjam(p) {
  return p.nama_peminjam || p.peminjam?.name || p.peminjam?.nama || '–'
}

function nimPeminjam(p) {
  return p.nim || p.peminjam?.nim || ''
}

// Menghitung jumlah hari keterlambatan peminjaman
function hitungTerlambat(p) {
  if (p.status !== 'dipinjam' || !p.tanggal_kembali_rencana) {
    return 0
  }

  const tanggalRencana = new Date(
    `${p.tanggal_kembali_rencana.slice(0, 10)}T00:00:00`
  )

  const sekarang = new Date()
  sekarang.setHours(0, 0, 0, 0)

  const selisih = sekarang.getTime() - tanggalRencana.getTime()

  return selisih > 0
    ? Math.floor(selisih / (1000 * 60 * 60 * 24))
    : 0
}

// Mengamankan teks CSV dari karakter pemisah dan baris baru
function nilaiCSV(nilai) {
  const teks = String(nilai ?? '')
  return `"${teks.replace(/"/g, '""')}"`
}

// Mengunduh seluruh data sesuai tab dan pencarian aktif
async function unduhCSV() {
  try {
    toast.success('Sedang menyiapkan file CSV...')

    const semuaData = []
    let halaman = 1
    let halamanTerakhir = 1

    do {
      const hasil = await getPeminjaman({
        ...filter,
        page: halaman,
        per_page: 100,
      })

      semuaData.push(...(hasil.data ?? []))
      halamanTerakhir = hasil.meta?.last_page ?? 1
      halaman++
    } while (halaman <= halamanTerakhir)

    if (semuaData.length === 0) {
      toast.error('Tidak ada data untuk diunduh.')
      return
    }

    const kolom = [
      'Kode',
      'Nama Peminjam',
      'NIM',
      'Nama Alat',
      'Jumlah',
      'Tanggal Pinjam',
      'Rencana Kembali',
      'Tanggal Kembali',
      'Status',
    ]

    const baris = semuaData.map((p) => [
      p.kode,
      namaPeminjam(p),
      nimPeminjam(p),
      p.alat?.nama,
      p.jumlah,
      p.tanggal_pinjam,
      p.tanggal_kembali_rencana,
      p.tanggal_kembali,
      p.terlambat ? 'terlambat' : p.status,
    ])

    const isi = [
      kolom.map(nilaiCSV).join(','),
      ...baris.map((barisData) => barisData.map(nilaiCSV).join(',')),
    ].join('\r\n')

    const blob = new Blob(
      ['\uFEFF' + isi],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const namaTab = filter.status || 'semua'

    link.href = url
    link.download = `peminjaman-${namaTab}-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)

    toast.success('File CSV berhasil diunduh.')
  } catch (err) {
    toast.error(pesanGalat(err))
  }
}

onMounted(muat)
</script>

<template>
  <section class="halaman-peminjaman">
    <header class="page-header">
      <div>
        <h1>Peminjaman</h1>
        <p>Catat dan pantau aktivitas peminjaman alat laboratorium.</p>
      </div>

      <div class="aksi-header">
        <BaseButton variant="secondary" @click="unduhCSV">
          <AppIcon name="download" :size="17" />
          Unduh CSV
        </BaseButton>

        <BaseButton @click="router.push('/peminjaman/tambah')">
          <AppIcon name="plus" :size="17" />
          Catat Peminjaman
        </BaseButton>
      </div>
    </header>

    <div class="panel">
      <div class="toolbar">
        <div class="tabs">
          <button
            v-for="tab in tabs"
            :key="tab.value"
            type="button"
            class="tab"
            :class="{ active: filter.status === tab.value }"
            @click="pilihTab(tab.value)"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="search-box">
          <BaseInput
            v-model="pencarian"
            placeholder="Cari kode, nama peminjam, NIM, atau alat..."
          />
        </div>
      </div>

      <AlertMessage v-if="error" type="danger" :message="error" />

      <div v-if="loading" class="loading-state">
        <span class="spinner"></span>
        <span>Memuat data peminjaman...</span>
      </div>

      <EmptyState
        v-else-if="daftar.length === 0"
        title="Belum ada data peminjaman"
        message="Data peminjaman yang sesuai akan muncul di sini."
      />

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Kode</th>
              <th>Peminjam</th>
              <th>Alat</th>
              <th>Tanggal Pinjam</th>
              <th>Rencana Kembali</th>
              <th>Terlambat (hari)</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="p in daftar" :key="p.id">
              <td>
                <span class="kode">{{ p.kode || '–' }}</span>
              </td>

              <td>
                <div class="nama-peminjam">{{ namaPeminjam(p) }}</div>
                <small class="text-muted">{{ nimPeminjam(p) }}</small>
              </td>

              <td>
                <div class="nama-alat">{{ p.alat?.nama || '–' }}</div>
                <small class="text-muted">
                  {{ p.jumlah }} unit
                </small>
              </td>

              <td>{{ formatTanggal(p.tanggal_pinjam) }}</td>

              <td>
                {{ formatTanggal(p.tanggal_kembali_rencana) }}
                <small
                  v-if="p.tanggal_kembali"
                  class="tanggal-kembali"
                >
                  Kembali: {{ formatTanggal(p.tanggal_kembali) }}
                </small>
              </td>

              <td>
                <span :class="{ 'terlambat-text': hitungTerlambat(p) > 0 }">
                  {{ hitungTerlambat(p) }} hari
                </span>
              </td>

              <td>
                <StatusBadge
                  :value="p.terlambat ? 'terlambat' : p.status"
                />
              </td>

              <td>
                <div class="aksi-baris">
                  <BaseButton
                    variant="secondary"
                    size="sm"
                    @click="router.push({ name: 'peminjaman-bukti', params: { id: p.id } })"
                  >
                    Cetak Bukti
                  </BaseButton>

                  <BaseButton
                    v-if="p.status === 'dipinjam'"
                    variant="primary"
                    size="sm"
                    :loading="prosesId === p.id"
                    :disabled="prosesId !== null"
                    @click="bukaKonfirmasi(p)"
                  >
                    Kembalikan
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <PaginationBar
        v-if="!loading && meta"
        :meta="meta"
        @change="ubahHalaman"
      />
    </div>

    <ConfirmDialog
      :show="dialogKembali"
      title="Konfirmasi Pengembalian"
      :message="`Apakah alat dari transaksi ${peminjamanDipilih?.kode || ''} sudah dikembalikan?`"
      confirm-text="Ya, Kembalikan"
      cancel-text="Batal"
      :danger="false"
      :loading="prosesId !== null"
      @confirm="konfirmasiKembali"
      @cancel="tutupKonfirmasi"
    />
  </section>
</template>

<style scoped>
.halaman-peminjaman {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.aksi-header,
.aksi-baris {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.page-header h1 {
  margin: 0 0 6px;
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text);
}

.page-header p {
  margin: 0;
  color: var(--color-text-muted);
}

.panel {
  padding: 20px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tab {
  padding: 9px 14px;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-muted);
  font-weight: 600;
  cursor: pointer;
}

.tab:hover {
  background: var(--color-bg);
  color: var(--color-text);
}

.tab.active {
  background: var(--color-primary-soft);
  color: var(--color-primary);
  border-color: var(--color-primary-soft);
}

.search-box {
  width: min(340px, 100%);
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  white-space: nowrap;
}

th {
  padding: 13px 12px;
  background: var(--color-bg);
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  font-weight: 700;
}

td {
  padding: 15px 12px;
  border-bottom: 1px solid var(--color-border);
  font-size: var(--font-size-sm);
  color: var(--color-text);
}

tbody tr:hover {
  background: var(--color-bg);
}

.kode {
  color: var(--color-primary);
  font-weight: 700;
}

.nama-peminjam,
.nama-alat {
  font-weight: 600;
}

.text-muted {
  color: var(--color-text-muted);
}

td small {
  display: block;
  margin-top: 4px;
}

.tanggal-kembali {
  color: var(--color-success);
}

.terlambat-text {
  color: var(--color-danger);
  font-weight: 700;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 48px 16px;
  color: var(--color-text-muted);
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: putar 0.7s linear infinite;
}

@keyframes putar {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 700px) {
  .panel {
    padding: 14px;
  }

  .toolbar {
    align-items: stretch;
  }

  .search-box {
    width: 100%;
  }
}
</style>
