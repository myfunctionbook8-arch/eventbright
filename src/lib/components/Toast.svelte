<script lang="ts">
  import { toast } from '$lib/stores/toast';
  import { flip } from 'svelte/animate';
  import { fade, fly } from 'svelte/transition';
</script>

<div class="toast-container">
  {#each $toast as t (t.id)}
    <div class="toast {t.type}" animate:flip transition:fly="{{ y: 20, duration: 300 }}">
      <div class="icon">
        {#if t.type === 'success'}
          ✓
        {:else if t.type === 'error'}
          ✕
        {:else}
          ℹ
        {/if}
      </div>
      <div class="message">{t.message}</div>
      <button class="close" onclick={() => toast.remove(t.id)}>×</button>
    </div>
  {/each}
</div>

<style>
  .toast-container {
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    z-index: 9999;
    pointer-events: none;
  }
  .toast {
    pointer-events: auto;
    display: flex;
    align-items: center;
    background: #1e1e1e;
    color: #fff;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    min-width: 300px;
    border-left: 4px solid;
    font-family: var(--font-sans, sans-serif);
  }
  .toast.success { border-left-color: #2ecc71; }
  .toast.error { border-left-color: #e74c3c; }
  .toast.info { border-left-color: #d4af37; }
  
  .icon {
    margin-right: 1rem;
    font-size: 1.2rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
  }
  .toast.success .icon { color: #2ecc71; }
  .toast.error .icon { color: #e74c3c; }
  .toast.info .icon { color: #d4af37; }

  .message {
    flex: 1;
    font-size: 0.95rem;
  }
  .close {
    background: none;
    border: none;
    color: #999;
    font-size: 1.4rem;
    cursor: pointer;
    padding: 0 0 0 1rem;
    transition: color 0.2s;
    line-height: 1;
  }
  .close:hover {
    color: #fff;
  }
</style>
