<script lang="ts">
  import { onMount } from 'svelte';

  let gridContainer: HTMLElement;

  onMount(() => {
    if (typeof window !== 'undefined') {
      const handleMouseMove = (e: MouseEvent) => {
        if (gridContainer) {
          gridContainer.style.setProperty('--mouse-x', `${e.clientX}px`);
          gridContainer.style.setProperty('--mouse-y', `${e.clientY}px`);
        }
      };

      window.addEventListener('mousemove', handleMouseMove);
      return () => window.removeEventListener('mousemove', handleMouseMove);
    }
  });
</script>

<div class="interactive-grid" bind:this={gridContainer}></div>

<style>
  .interactive-grid {
    position: fixed;
    inset: 0;
    z-index: 0; /* Placed over background images but behind text */
    pointer-events: none;
    
    /* Gold grid lines */
    background-size: 60px 60px;
    background-image:
      linear-gradient(to right, rgba(212, 175, 55, 0.45) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(212, 175, 55, 0.45) 1px, transparent 1px);
    
    /* The interactive spotlight mask */
    mask-image: radial-gradient(
      800px circle at var(--mouse-x, 50vw) var(--mouse-y, 50vh),
      rgba(0, 0, 0, 1) 0%,
      transparent 80%
    );
    -webkit-mask-image: radial-gradient(
      800px circle at var(--mouse-x, 50vw) var(--mouse-y, 50vh),
      rgba(0, 0, 0, 1) 0%,
      transparent 80%
    );

    /* Smooth transition for when mouse leaves */
    transition: mask-image 0.2s ease, -webkit-mask-image 0.2s ease;
  }
  @media (max-width: 768px) {
    .interactive-grid {
      display: none !important;
    }
  }
</style>
