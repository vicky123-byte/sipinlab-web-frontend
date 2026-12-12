<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useToastStore } from '@/stores/toast'
import { getAlat } from '@/services/alatService'
import { createPeminjaman } from '@/services/peminjamanService'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import { tanggalInput } from '@/utils/format'

import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()

const daftarAlat = ref([])
const loadingAlat = ref(false)
const loadingSimpan = ref(false)
const error = ref('')
const errors = ref({})

const form = reactive({
  alat_id: '',
  nama_peminjam: '',
  nim: '',
  jumlah: 1,
  tanggal_pinjam: tanggalInput(),
  tanggal_kembali_rencana: tanggalInput(3),
  catatan: '',
})

const opsiAlat = computed(() =>
  daftarAlat.value
    .filter(
      (alat) =>
        Number(alat.jumlah_tersedia) > 0 &&
        alat.kondisi !== 'rusak_berat',
    )
    .map((alat) => ({
      value: String(alat.id),
      label: `${alat.kode} – ${alat.nama} (tersedia ${alat.jumlah_tersedia})`,
    })),
)

const alatTerpilih = computed(() =>
  daftarAlat.value.find(
    (alat) => String(alat.id) === String(form.alat_id),
  ),
)

async function muatAlat() {
  loadingAlat.value = true
  error.value = ''

  try {
    const hasil = await getAlat({
      tersedia: 1,
      per_page: 100,
    })

    daftarAlat.value = hasil.data ?? []
  } catch (err) {
    error.value = pesanGalat(err)
  } finally {
    loadingAlat.value = false
  }
}

function validasi() {
  errors.value = {}

  if (!form.alat_id) {
    errors.value.alat_id = 'Silakan pilih alat.'
  }

  if (!form.nama_peminjam.trim()) {
    errors.value.nama_peminjam = 'Nama peminjam wajib diisi.'
  }

  if (!form.nim.trim()) {
    errors.value.nim = 'NIM wajib diisi.'
  }

  if (!form.jumlah || Number(form.jumlah) < 1) {
    errors.value.jumlah = 'Jumlah minimal 1 unit.'
  }

  if (
    alatTerpilih.value &&
    Number(form.jumlah) > Number(alatTerpilih.value.jumlah_tersedia)
  ) {
    errors.value.jumlah =
      `Maksimal ${alatTerpilih.value.jumlah_tersedia} unit.`
  }

  return Object.keys(errors.value).length === 0
}

async function simpan() {
  if (!validasi()) return

  loadingSimpan.value = true
  error.value = ''

  try {
    const hasil = await createPeminjaman({
      ...form,
      alat_id: Number(form.alat_id),
      jumlah: Number(form.jumlah),
    })

    toast.success(
      `${hasil.message || 'Peminjaman berhasil dicatat.'} Kode: ${hasil.data?.kode || ''}`,
    )

    router.push('/peminjaman')
  } catch (err) {
    errors.value = galatValidasi(err)
    error.value = pesanGalat(err)
  } finally {
    loadingSimpan.value = false
  }
}

onMounted(muatAlat)
</script>

<template>
  <section class="halaman-form">
    <header class="page-header">
      <div>
        <h1>Catat Peminjaman</h1>
        <p>Isi data peminjam dan alat yang akan dipinjam.</p>
      </div>
    </header>

    <form class="form-panel" @submit.prevent="simpan">
      <AlertMessage
        v-if="error"
        type="danger"
        :message="error"
      />

      <div class="form-section">
        <h2>Informasi Alat</h2>
        <p class="section-description">
          Pilih alat laboratorium yang tersedia.
        </p>

        <div v-if="loadingAlat" class="loading">
          Memuat daftar alat...
        </div>

        <div v-else-if="opsiAlat.length === 0" class="empty-info">
          Tidak ada alat yang tersedia untuk dipinjam.
        </div>

        <BaseSelect
          v-else
          v-model="form.alat_id"
          label="Pilih Alat"
          placeholder="Pilih alat laboratorium"
          :options="opsiAlat"
          :error="errors.alat_id"
          required
        />

        <div v-if="alatTerpilih" class="stock-info">
          <div>
            <strong>{{ alatTerpilih.nama }}</strong>
            <span>
              Lokasi: {{ alatTerpilih.lokasi || 'Belum ditentukan' }}
            </span>
          </div>

          <div class="stock-number">
            <strong>{{ alatTerpilih.jumlah_tersedia }}</strong>
            <span>
              dari {{ alatTerpilih.jumlah_total ?? alatTerpilih.jumlah_tersedia }}
              unit tersedia
            </span>
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2>Informasi Peminjam</h2>
        <p class="section-description">
          Masukkan identitas orang yang meminjam alat.
        </p>

        <div class="form-grid">
          <BaseInput
            v-model="form.nama_peminjam"
            label="Nama Peminjam"
            placeholder="Masukkan nama lengkap"
            :error="errors.nama_peminjam"
            required
          />

          <BaseInput
            v-model="form.nim"
            label="NIM"
            placeholder="Masukkan NIM"
            :error="errors.nim"
            required
          />
        </div>
      </div>

      <div class="form-section">
        <h2>Detail Peminjaman</h2>
        <p class="section-description">
          Tentukan jumlah dan periode peminjaman.
        </p>

        <div class="form-grid">
          <BaseInput
            v-model="form.jumlah"
            label="Jumlah Alat"
            type="number"
            placeholder="Masukkan jumlah"
            :error="errors.jumlah"
            required
          />

          <BaseInput
            v-model="form.tanggal_pinjam"
            label="Tanggal Pinjam"
            type="date"
            :error="errors.tanggal_pinjam"
            required
          />

          <BaseInput
            v-model="form.tanggal_kembali_rencana"
            label="Rencana Tanggal Kembali"
            type="date"
            :error="errors.tanggal_kembali_rencana"
            required
          />
        </div>

        <div class="notes-field">
          <BaseInput
            v-model="form.catatan"
            label="Catatan"
            type="textarea"
            placeholder="Tambahkan catatan jika diperlukan..."
            :error="errors.catatan"
          />
        </div>
      </div>

      <div class="form-actions">
        <BaseButton
          variant="secondary"
          type="button"
          :disabled="loadingSimpan"
          @click="router.push('/peminjaman')"
        >
          Batal
        </BaseButton>

        <BaseButton
          type="submit"
          :loading="loadingSimpan"
          :disabled="loadingAlat || opsiAlat.length === 0"
        >
          Simpan Peminjaman
        </BaseButton>
      </div>
    </form>
  </section>
</template>

<style scoped>
.halaman-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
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

.form-panel {
  padding: 24px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.form-section {
  padding-bottom: 24px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--color-border);
}

.form-section h2 {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 700;
}

.section-description {
  margin: 0 0 20px;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.stock-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-top: 16px;
  padding: 16px;
  border: 1px solid var(--color-success);
  border-radius: var(--radius-md);
  background: var(--color-success-soft);
  color: var(--color-success);
}

.stock-info span {
  display: block;
  margin-top: 4px;
  font-size: var(--font-size-xs);
}

.stock-number {
  text-align: right;
}

.stock-number strong {
  font-size: 20px;
}

.notes-field {
  margin-top: 20px;
}

.loading,
.empty-info {
  padding: 16px;
  margin-bottom: 16px;
  border-radius: var(--radius-md);
  background: var(--color-bg);
  color: var(--color-text-muted);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 650px) {
  .form-panel {
    padding: 16px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .stock-info {
    align-items: flex-start;
    flex-direction: column;
  }

  .stock-number {
    text-align: left;
  }
}
</style>
