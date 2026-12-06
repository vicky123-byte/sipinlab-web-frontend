<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import {
  createKategori,
  deleteKategori,
  getKategori,
  updateKategori,
} from '@/services/kategoriService'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const auth = useAuthStore()
const toast = useToastStore()

const daftar = ref([])
const loading = ref(true)
const galat = ref('')
const errors = ref({})
const menyimpan = ref(false)

const form = reactive({
  id: null,
  nama: '',
  deskripsi: '',
})

const dialogHapus = ref(false)
const kategoriTerpilih = ref(null)
const menghapus = ref(false)

const modeUbah = ref(false)

async function muat() {
  loading.value = true
  galat.value = ''

  try {
    daftar.value = await getKategori()
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

function pilihUntukDiubah(kategori) {
  modeUbah.value = true

  Object.assign(form, {
    id: kategori.id,
    nama: kategori.nama,
    deskripsi: kategori.deskripsi ?? '',
  })

  errors.value = {}
  galat.value = ''

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function batal() {
  modeUbah.value = false

  Object.assign(form, {
    id: null,
    nama: '',
    deskripsi: '',
  })

  errors.value = {}
  galat.value = ''
}

function validasiKlien() {
  const hasil = {}

  if (!form.nama.trim()) {
    hasil.nama = ['Nama kategori wajib diisi.']
  }

  errors.value = hasil

  return Object.keys(hasil).length === 0
}

async function simpan() {
  galat.value = ''

  if (!validasiKlien()) return

  menyimpan.value = true

  try {
    const payload = {
      nama: form.nama.trim(),
      deskripsi: form.deskripsi.trim(),
    }

    const hasil = modeUbah.value
      ? await updateKategori(form.id, payload)
      : await createKategori(payload)

    toast.success(
      hasil.message ||
        (modeUbah.value
          ? 'Kategori berhasil diperbarui.'
          : 'Kategori berhasil ditambahkan.'),
    )

    batal()
    await muat()
  } catch (error) {
    errors.value = galatValidasi(error)

    if (!Object.keys(errors.value).length) {
      galat.value = pesanGalat(error)
    }
  } finally {
    menyimpan.value = false
  }
}

function mintaHapus(kategori) {
  kategoriTerpilih.value = kategori
  dialogHapus.value = true
}

function batalHapus() {
  if (menghapus.value) return

  dialogHapus.value = false
  kategoriTerpilih.value = null
}

async function konfirmasiHapus() {
  if (!kategoriTerpilih.value || menghapus.value) return

  menghapus.value = true

  try {
    const hasil = await deleteKategori(kategoriTerpilih.value.id)

    toast.success(hasil.message || 'Kategori berhasil dihapus.')

    if (form.id === kategoriTerpilih.value.id) {
      batal()
    }

    dialogHapus.value = false
    kategoriTerpilih.value = null

    await muat()
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    menghapus.value = false
  }
}

onMounted(muat)
</script>

<template>
  <div class="kategori-page">
    <div class="page-header">
      <div>
        <h1>Kategori</h1>
        <p>Kelompokkan alat agar lebih mudah dikelola dan dicari.</p>
      </div>

      <BaseButton
        v-if="modeUbah"
        variant="secondary"
        @click="batal"
      >
        <AppIcon name="plus" :size="16" />
        Kategori baru
      </BaseButton>
    </div>

    <AlertMessage v-if="galat" type="danger" :message="galat" />

    <div class="kategori-layout">
      <form class="card kategori-form" novalidate @submit.prevent="simpan">
        <div class="form-heading">
          <div class="form-icon">
            <AppIcon :name="modeUbah ? 'edit' : 'tag'" :size="20" />
          </div>

          <div>
            <h3>{{ modeUbah ? 'Ubah Kategori' : 'Tambah Kategori' }}</h3>
            <p>
              {{
                modeUbah
                  ? 'Perbarui informasi kategori.'
                  : 'Masukkan informasi kategori baru.'
              }}
            </p>
          </div>
        </div>

        <div class="form-fields">
          <BaseInput
            v-model="form.nama"
            label="Nama kategori"
            placeholder="Contoh: Mekanika"
            :error="errors.nama?.[0]"
            required
          />

          <BaseInput
            v-model="form.deskripsi"
            label="Deskripsi"
            type="textarea"
            placeholder="Masukkan deskripsi kategori (opsional)"
            :error="errors.deskripsi?.[0]"
          />
        </div>

        <div class="form-actions">
          <BaseButton
            v-if="modeUbah"
            variant="secondary"
            :disabled="menyimpan"
            @click="batal"
          >
            Batal
          </BaseButton>

          <BaseButton
            type="submit"
            :loading="menyimpan"
            block
          >
            <AppIcon :name="modeUbah ? 'check' : 'plus'" :size="16" />
            {{ modeUbah ? 'Simpan Perubahan' : 'Tambah Kategori' }}
          </BaseButton>
        </div>
      </form>

      <section class="card kategori-list">
        <div class="list-heading">
          <div>
            <h3>Daftar Kategori</h3>
            <p>Seluruh kategori alat laboratorium.</p>
          </div>

          <span class="jumlah-kategori">
            {{ daftar.length }} kategori
          </span>
        </div>

        <div v-if="loading" class="loading-state">
          <span class="loader"></span>
          <p>Memuat data kategori...</p>
        </div>

        <div v-else-if="daftar.length === 0" class="empty-state">
          <div class="empty-icon">
            <AppIcon name="tag" :size="28" />
          </div>
          <strong>Belum ada kategori</strong>
          <p>Tambahkan kategori pertama melalui formulir.</p>
        </div>

        <div v-else class="table-wrap">
          <table class="table kategori-table">
            <thead>
              <tr>
                <th>Nama Kategori</th>
                <th>Deskripsi</th>
                <th class="text-right">Jenis Alat</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="kategori in daftar" :key="kategori.id">
                <td>
                  <div class="nama-kategori">
                    <span class="kategori-dot"></span>
                    <strong>{{ kategori.nama }}</strong>
                  </div>
                </td>

                <td class="deskripsi-kategori">
                  {{ kategori.deskripsi || '—' }}
                </td>

                <td class="text-right">
                  <span class="jumlah-alat">
                    {{ kategori.jumlah_alat ?? 0 }}
                  </span>
                </td>

                <td>
                  <div class="actions">
                    <BaseButton
                      variant="secondary"
                      size="sm"
                      @click="pilihUntukDiubah(kategori)"
                    >
                      <AppIcon name="edit" :size="15" />
                      Ubah
                    </BaseButton>

                    <BaseButton
                      v-if="auth.isAdmin"
                      variant="danger"
                      size="sm"
                      @click="mintaHapus(kategori)"
                    >
                      <AppIcon name="trash" :size="15" />
                      Hapus
                    </BaseButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="!loading && daftar.length > 0" class="list-footer">
          Menampilkan {{ daftar.length }} kategori.
        </div>
      </section>
    </div>

    <ConfirmDialog
      :show="dialogHapus"
      title="Hapus Kategori?"
      :message="
        kategoriTerpilih
          ? `Apakah Anda yakin ingin menghapus kategori '${kategoriTerpilih.nama}'? Tindakan ini tidak dapat dibatalkan.`
          : ''
      "
      confirm-text="Ya, Hapus"
      cancel-text="Batal"
      danger
      :loading="menghapus"
      @confirm="konfirmasiHapus"
      @cancel="batalHapus"
    />
  </div>
</template>

<style scoped>
.kategori-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.kategori-layout {
  display: grid;
  grid-template-columns: minmax(280px, 320px) minmax(0, 1fr);
  gap: var(--space-4);
  align-items: start;
}

.kategori-form,
.kategori-list {
  min-width: 0;
  padding: var(--space-5);
}

.form-heading,
.list-heading {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
}

.form-heading h3,
.list-heading h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text);
}

.form-heading p,
.list-heading p {
  margin: 4px 0 0;
  color: var(--color-text-muted);
  font-size: 12px;
}

.form-icon,
.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: var(--radius-md);
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.form-fields {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.form-actions {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-5);
}

.list-heading {
  justify-content: space-between;
}

.jumlah-kategori {
  white-space: nowrap;
  border-radius: 20px;
  padding: 6px 10px;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 700;
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
}

.kategori-table {
  width: 100%;
  min-width: 540px;
}

.nama-kategori {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--color-text);
}

.kategori-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-primary);
  flex-shrink: 0;
}

.deskripsi-kategori {
  color: var(--color-text-muted);
  max-width: 220px;
}

.jumlah-alat {
  display: inline-flex;
  justify-content: center;
  min-width: 30px;
  padding: 4px 9px;
  border-radius: 20px;
  background: var(--color-bg);
  color: var(--color-text);
  font-weight: 600;
  font-size: 12px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 6px;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 45px 16px;
  text-align: center;
}

.loading-state p,
.empty-state p {
  color: var(--color-text-muted);
  font-size: 13px;
}

.empty-state strong {
  margin-top: 12px;
  color: var(--color-text);
}

.loader {
  width: 26px;
  height: 26px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: putar 0.8s linear infinite;
}

.list-footer {
  padding-top: var(--space-3);
  margin-top: var(--space-3);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 12px;
}

@keyframes putar {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 960px) {
  .kategori-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .kategori-form,
  .kategori-list {
    padding: var(--space-4);
  }

  .form-actions {
    flex-wrap: wrap;
  }
}
</style>
