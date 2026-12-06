
<script setup>
const user = {
  name: 'Admin Laboratorium',
  role: 'admin',
}
</script>

<template>
  <section class="profil-page">
    <h1>Profil Pengguna</h1>
    <p>Informasi akun pengguna SIPINLAB.</p>

    <div class="profil-card">
      <div class="avatar">{{ user.name.charAt(0) }}</div>

      <div>
        <h2>{{ user.name }}</h2>
        <span class="role">{{ user.role }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.profil-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.profil-card {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.avatar {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 24px;
  font-weight: 700;
}

.role {
  color: var(--color-text-muted);
}
</style>
