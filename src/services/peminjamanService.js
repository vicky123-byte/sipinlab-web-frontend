import api from './api'

// Mengambil daftar peminjaman
export async function getPeminjaman(params = {}) {
  const { data } = await api.get('/peminjaman', { params })
  return data
}

// Mencatat peminjaman baru
export async function createPeminjaman(payload) {
  const { data } = await api.post('/peminjaman', payload)
  return data
}

// Memproses pengembalian alat
export async function kembalikanPeminjaman(id) {
  const { data } = await api.patch(`/peminjaman/${id}/kembali`)
  return data
}

// Mengambil detail satu transaksi peminjaman
export async function getPeminjamanDetail(id) {
  const { data } = await api.get(`/peminjaman/${id}`)
  return data
}