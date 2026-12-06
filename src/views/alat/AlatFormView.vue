<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import {
  createAlat,
  getAlatById,
  updateAlat,
} from '@/services/alatService'
import { getKategori } from '@/services/kategoriService'
import { useToastStore } from '@/stores/toast'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import { opsiKondisi } from '@/utils/format'
import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const props = defineProps({
  id: { type: [String, Number], default: null },
})

const router = useRouter()
const toast = useToastStore()

const form = reactive({
  kategori_id: '',
  kode: '',
  nama: '',
  merek: '',
  lokasi: '',
  jumlah_total: 1,
  kondisi: 'baik',
  keterangan: '',
})

const errors = ref({})
const opsiKategori = ref([])
const galat = ref('')
const loading = ref(false)
const menyimpan = ref(false)
const dialogKeluar = ref(false)
const snapshot = ref('')
const sudahDisimpan = ref(false)
let penyelesaiNavigasi = null

const sedangMengubah = computed(() => Boolean(props.id))
const judul = computed(() =>
  sedangMengubah.value ? 'Ubah Data Alat' : 'Tambah Alat',
)

const berubah = computed(() => {
  if (!snapshot.value) return false
  return JSON.stringify(form) !== snapshot.value
})

function ambilSnapshot() {
  snapshot.value = JSON.stringify(form)
}

function validasiKlien() {
  const hasil = {}

  if (!form.kategori_id) hasil.kategori_id = ['Kategori wajib dipilih.']
  if (!form.kode.trim()) hasil.kode = ['Kode alat wajib diisi.']
  if (!form.nama.trim()) hasil.nama = ['Nama alat wajib diisi.']

  if (
    form.jumlah_total === '' ||
    Number(form.jumlah_total) < 1 ||
    !Number.isInteger(Number(form.jumlah_total))
  ) {
    hasil.jumlah_total = ['Jumlah total minimal 1 unit.']
  }

  errors.value = hasil
  return Object.keys(hasil).length === 0
}

async function muatKategori() {
  try {
    const hasil = await getKategori()
    opsiKategori.value = (hasil || []).map((item) => ({
      value: String(item.id),
      label: item.nama,
    }))
  } catch (error) {
    galat.value = pesanGalat(error)
  }
}

async function muatAlat() {
  if (!sedangMengubah.value) {
    ambilSnapshot()
    return
  }

  loading.value = true
  galat.value = ''

  try {
    const alat = await getAlatById(props.id)

    Object.assign(form, {
      kategori_id: String(alat.kategori_id ?? ''),
      kode: alat.kode ?? '',
      nama: alat.nama ?? '',
      merek: alat.merek ?? '',
      lokasi: alat.lokasi ?? '',
      jumlah_total: Number(alat.jumlah_total ?? 1),
      kondisi: alat.kondisi ?? 'baik',
      keterangan: alat.keterangan ?? '',
    })

    ambilSnapshot()
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

async function simpan() {
  if (!validasiKlien()) return

  menyimpan.value = true
  errors.value = {}
  galat.value = ''

  const payload = {
    kategori_id: Number(form.kategori_id),
    kode: form.kode.trim(),
    nama: form.nama.trim(),
    merek: form.merek.trim() || null,
    lokasi: form.lokasi.trim() || null,
    jumlah_total: Number(form.jumlah_total),
    kondisi: form.kondisi,
    keterangan: form.keterangan.trim() || null,
  }

  try {
    const hasil = sedangMengubah.value
      ? await updateAlat(props.id, payload)
      : await createAlat(payload)

    sudahDisimpan.value = true
    toast.success(
      hasil.message ||
        (sedangMengubah.value
          ? 'Alat berhasil diperbarui.'
          : 'Alat berhasil ditambahkan.'),
    )

    router.push('/alat')
  } catch (error) {
    errors.value = galatValidasi(error)

    if (!Object.keys(errors.value).length) {
      galat.value = pesanGalat(error)
    }
  } finally {
    menyimpan.value = false
  }
}

function konfirmasiKeluar() {
  dialogKeluar.value = false
  penyelesaiNavigasi?.(true)
  penyelesaiNavigasi = null
}

function batalkanKeluar() {
  dialogKeluar.value = false
  penyelesaiNavigasi?.(false)
  penyelesaiNavigasi = null
}

onBeforeRouteLeave(() => {
  if (!berubah.value || sudahDisimpan.value) return true

  dialogKeluar.value = true

  return new Promise((resolve) => {
    penyelesaiNavigasi = resolve
  })
})

watch(
  () => [form.kategori_id, form.kode, form.nama, form.merek, form.lokasi,
    form.jumlah_total, form.kondisi, form.keterangan],
  () => {
    errors.value = {}
  },
)

onMounted(async () => {
  await Promise.all([muatKategori(), muatAlat()])
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>{{ judul }}</h1>
        <p>
          {{
            sedangMengubah
              ? 'Perbarui informasi inventaris alat laboratorium.'
              : 'Tambahkan alat baru ke inventaris laboratorium.'
          }}
        </p>
      </div>

      <BaseButton variant="secondary" @click="router.push('/alat')">
        <AppIcon name="undo" :size="17" />
        Kembali
      </BaseButton>
    </div>

    <section class="card form-card">
      <div v-if="loading" class="loading-state">
        Memuat data alat...
      </div>

      <template v-else>
        <AlertMessage :message="galat" />

        <form novalidate @submit.prevent="simpan">
          <div class="form-grid">
            <BaseSelect
              v-model="form.kategori_id"
              class="full"
              label="Kategori"
              :options="opsiKategori"
              placeholder="Pilih kategori alat"
              :error="errors.kategori_id"
              required
            />

            <BaseInput
              v-model="form.kode"
              label="Kode alat"
              placeholder="Contoh: OPT-004"
              :error="errors.kode"
              required
            />

            <BaseInput
              v-model="form.nama"
              label="Nama alat"
              placeholder="Masukkan nama alat"
              :error="errors.nama"
              required
            />

            <BaseInput
              v-model="form.merek"
              label="Merek"
              placeholder="Masukkan merek alat"
              :error="errors.merek"
            />

            <BaseInput
              v-model="form.lokasi"
              label="Lokasi"
              placeholder="Contoh: Laboratorium A"
              :error="errors.lokasi"
            />

            <BaseInput
              v-model="form.jumlah_total"
              label="Jumlah total"
              type="number"
              :error="errors.jumlah_total"
              hint="Minimal 1 unit."
              required
            />

            <BaseSelect
              v-model="form.kondisi"
              label="Kondisi"
              :options="opsiKondisi"
              :error="errors.kondisi"
              required
            />

            <BaseInput
              v-model="form.keterangan"
              class="full"
              label="Keterangan"
              type="textarea"
              placeholder="Catatan tambahan (opsional)"
              :error="errors.keterangan"
            />
          </div>

          <div class="form-actions">
            <BaseButton
              variant="secondary"
              :disabled="menyimpan"
              @click="router.push('/alat')"
            >
              Batal
            </BaseButton>

            <BaseButton type="submit" :loading="menyimpan">
              <AppIcon name="check" :size="17" />
              Simpan
            </BaseButton>
          </div>
        </form>
      </template>
    </section>

    <ConfirmDialog
      :show="dialogKeluar"
      title="Tinggalkan formulir?"
      message="Perubahan yang belum disimpan akan hilang. Apakah Anda yakin ingin meninggalkan halaman ini?"
      confirm-text="Ya, tinggalkan"
      cancel-text="Tetap di sini"
      @confirm="konfirmasiKeluar"
      @cancel="batalkanKeluar"
    />
  </div>
</template>

<style scoped>
.form-card {
  max-width: 760px;
}
.loading-state {
  padding: 24px;
  color: var(--color-text-muted);
  text-align: center;
}
</style>
