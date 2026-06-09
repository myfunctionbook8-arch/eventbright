<script lang="ts">
  let { children } = $props();
</script>

<div class="admin-layout">
  <aside class="sidebar">
    <div class="logo">Admin</div>
    <nav>
      <a href="/admin/vendors">Vendors</a>
      <a href="/admin/packages">Packages</a>
      <a href="/admin/consultations">Consultations</a>
      <a href="/admin/inquiries">Inquiries</a>
      <a href="/admin/settings">Settings</a>
    </nav>
  </aside>
  <main class="content">
    {@render children()}
  </main>
</div>

<style>
  .admin-layout {
    display: flex;
    min-height: 100vh;
    background: var(--bg-gradient);
    color: var(--text-primary);
    font-family: var(--font-sans);
  }
  .sidebar {
    width: 260px;
    background-color: var(--bg-color);
    border-right: 1px solid var(--card-border);
    padding: 3rem 0;
    display: flex;
    flex-direction: column;
    box-shadow: 4px 0 15px rgba(0,0,0,0.03);
  }
  .sidebar .logo {
    font-size: 1.2rem;
    letter-spacing: 3px;
    text-transform: uppercase;
    text-align: center;
    margin-bottom: 3rem;
    color: var(--accent-gold);
    font-family: var(--font-serif);
    font-weight: bold;
  }
  .sidebar nav {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .sidebar nav a {
    display: block;
    padding: 1rem 2rem;
    color: var(--text-secondary);
    text-decoration: none;
    font-size: 0.9rem;
    letter-spacing: 1px;
    text-transform: uppercase;
    transition: all 0.3s ease;
    border-left: 3px solid transparent;
  }
  .sidebar nav a:hover {
    color: var(--accent-gold);
    background: rgba(212, 175, 55, 0.05);
    border-left-color: var(--accent-gold);
  }
  .content {
    flex: 1;
    padding: 4rem;
    overflow-y: auto;
  }
</style>
