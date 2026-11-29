<script setup>
defineProps({
  kode: { type: String, required: true },
  nama: { type: String, required: true },
  tersedia: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  kondisi: { type: String, default: 'baik' },
})

const emit = defineEmits(['pinjam', 'kembali'])

const labelKondisi = {
  baik: 'Baik',
  rusak_ringan: 'Rusak Ringan',
  rusak_berat: 'Rusak Berat',
}
</script>

<template>
  <article class="kartu" :class="{ habis: tersedia === 0 }">
    <span class="kode">{{ kode }}</span>

    <h3>{{ nama }}</h3>

    <p>
      Tersedia <strong>{{ tersedia }}</strong> dari {{ total }} unit
    </p>

    <span class="kondisi" :class="kondisi">
      {{ labelKondisi[kondisi] || 'Tidak diketahui' }}
    </span>

    <p v-if="tersedia === 0" class="label-habis">
      Stok habis
    </p>

    <div class="tombol">
      <button
        :disabled="tersedia === 0"
        @click="emit('pinjam', kode)"
      >
        Pinjam 1 unit
      </button>

      <button
        class="btn-kembali"
        :disabled="tersedia >= total"
        @click="emit('kembali', kode)"
      >
        Kembalikan 1 unit
      </button>
    </div>
  </article>
</template>

<style scoped>
.kartu {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  background: #fff;
}

.kartu.habis {
  opacity: 0.8;
}

.kode {
  font-size: 12px;
  color: #64748b;
}

h3 {
  margin: 4px 0 8px;
}

.kondisi {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  margin: 5px 0;
}

.baik {
  background: #dcfce7;
  color: #166534;
}

.rusak_ringan {
  background: #fef3c7;
  color: #92400e;
}

.rusak_berat {
  background: #fee2e2;
  color: #991b1b;
}

.label-habis {
  color: #b91c1c;
  font-weight: 600;
}

.tombol {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

button {
  padding: 8px 12px;
  border: 0;
  border-radius: 8px;
  background: #0e7c66;
  color: #fff;
  cursor: pointer;
}

.btn-kembali {
  background: #2563eb;
}

button:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}
</style>
