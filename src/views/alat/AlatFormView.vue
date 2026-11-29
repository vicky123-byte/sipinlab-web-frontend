<template>
  <div>
    <h1>Form Alat</h1>
    <p>Tambah atau ubah data alat.</p>
    <div>Isi halaman ini dibuat pada Modul 7.</div>
    <p>ID alat: {{ $route.params.id ?? '(data baru)' }}</p>
  </div>
</template>