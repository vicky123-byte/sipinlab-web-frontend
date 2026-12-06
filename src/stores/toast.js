import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useToastStore = defineStore('toast', () => {
  const items = ref([])
  let nextId = 1

  function tampil(message, type = 'info', durasi = 3000) {
    const id = nextId++
    items.value.push({ id, message, type })

    setTimeout(() => {
      items.value = items.value.filter((item) => item.id !== id)
    }, durasi)
  }

  function success(message) {
    tampil(message, 'success')
  }

  function error(message) {
    tampil(message, 'danger', 4500)
  }

  function hapus(id) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  return { items, tampil, success, error, hapus }
})
