<script lang="ts">
  import { onMount } from 'svelte';
  import { toast } from '$lib/stores/toast';

  let { children } = $props();

  let isAuthenticated = $state(false);
  let isChecking = $state(true);
  
  let username = $state('');
  let password = $state('');

  onMount(() => {
    if (typeof window !== 'undefined') {
      if (localStorage.getItem('admin_auth') === 'true') {
        isAuthenticated = true;
      }
      isChecking = false;
    }
  });

  function handleLogin() {
    if (username === 'eventbright' && password === '744@2026') {
      isAuthenticated = true;
      if (typeof window !== 'undefined') {
        localStorage.setItem('admin_auth', 'true');
      }
      toast.show('Logged in successfully', 'success');
    } else {
      toast.show('Invalid credentials', 'error');
    }
  }

  function handleLogout() {
    isAuthenticated = false;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_auth');
    }
    toast.show('Logged out', 'info');
  }
</script>

{#if isChecking}
  <div class="loading-screen">
    <div class="loader"></div>
  </div>
{:else if !isAuthenticated}
  <div class="login-wrapper">
    <div class="login-card">
      <div class="logo">Event Bright</div>
      <h2 class="glow-text">Admin Portal</h2>
      <p class="subtitle">Enter your credentials to access the secure area.</p>
      
      <form onsubmit={(e) => { e.preventDefault(); handleLogin(); }}>
        <div class="form-group">
          <label>Username</label>
          <input type="text" bind:value={username} placeholder="Username" required />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" bind:value={password} placeholder="••••••••" required />
        </div>
        <button type="submit" class="btn-primary">SIGN IN</button>
      </form>
    </div>
  </div>
{:else}
  <div class="admin-layout">
    <aside class="sidebar">
      <div class="logo">Admin</div>
      <nav>
        <a href="/admin">📊 Dashboard</a>
        <a href="/admin/vendors">🏪 Vendors</a>
        <a href="/admin/venues">🏰 Manage Venues</a>
        <a href="/admin/services">🛠️ Essential Services</a>
        <a href="/admin/packages">📦 Instant Packages</a>
        <a href="/admin/honeymoon">🌴 Honeymoon Packages</a>
        <a href="/admin/consultations">💬 Consultations</a>
        <a href="/admin/inquiries">📥 Inquiries</a>
        <a href="/admin/venue-inquiries">📅 Venue Inquiries</a>
        <a href="/admin/settings">⚙️ Settings</a>
      </nav>
      <div class="logout-container">
        <button class="logout-btn" onclick={handleLogout}>Log Out</button>
      </div>
    </aside>
    <main class="content">
      {@render children()}
    </main>
  </div>
{/if}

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
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 1rem 2rem;
    color: var(--text-secondary);
    text-decoration: none;
    font-size: 0.95rem;
    letter-spacing: 0.5px;
    font-weight: 500;
    transition: all 0.3s ease;
    border-left: 3px solid transparent;
  }
  .sidebar nav a:hover {
    color: var(--accent-gold);
    background: rgba(212, 175, 55, 0.05);
    border-left-color: var(--accent-gold);
    transform: translateX(5px);
  }
  .content {
    flex: 1;
    padding: 4rem;
    overflow-y: auto;
  }
  .logout-container {
    margin-top: auto;
    padding: 2rem;
  }
  .logout-btn {
    width: 100%;
    background: transparent;
    border: 1px solid var(--text-secondary);
    color: var(--text-secondary);
    padding: 0.75rem;
    border-radius: 4px;
    cursor: pointer;
    font-family: var(--font-sans);
    transition: all 0.3s ease;
  }
  .logout-btn:hover {
    color: var(--accent-gold);
    border-color: var(--accent-gold);
  }

  /* Login Screen */
  .login-wrapper {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-gradient);
  }
  .login-card {
    background: var(--card-bg);
    border: 1px solid var(--accent-gold);
    border-radius: 8px;
    padding: 3rem;
    width: 100%;
    max-width: 400px;
    text-align: center;
    box-shadow: 0 20px 40px rgba(0,0,0,0.5);
  }
  .login-card .logo {
    font-family: var(--font-serif);
    color: var(--text-secondary);
    letter-spacing: 2px;
    text-transform: uppercase;
    font-size: 0.9rem;
    margin-bottom: 0.5rem;
  }
  .login-card h2 {
    font-size: 2rem;
    margin-bottom: 0.5rem;
  }
  .login-card .subtitle {
    color: var(--text-secondary);
    font-size: 0.9rem;
    margin-bottom: 2rem;
  }
  .login-card form {
    text-align: left;
  }
  .login-card .form-group {
    margin-bottom: 1.5rem;
  }
  .login-card label {
    display: block;
    margin-bottom: 0.5rem;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--text-secondary);
  }
  .login-card input {
    width: 100%;
    padding: 1rem;
    background: rgba(255,255,255,0.03);
    border: 1px solid var(--card-border);
    border-radius: 4px;
    color: var(--text-primary);
    font-family: var(--font-sans);
  }
  .login-card input:focus {
    outline: none;
    border-color: var(--accent-gold);
  }
  .login-card .btn-primary {
    width: 100%;
    margin-top: 1rem;
  }
  
  .loading-screen {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-gradient);
  }
  .loader {
    width: 40px;
    height: 40px;
    border: 3px solid rgba(212, 175, 55, 0.3);
    border-radius: 50%;
    border-top-color: var(--accent-gold);
    animation: spin 1s ease-in-out infinite;
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>
