<script lang="ts">
  const images = [
    'https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1520854221256-17451cc331bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1530103862676-de3c9de59f9c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1511556820780-d912e42b4980?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
  ];
  
  // Create static shuffled arrays to prevent hydration mismatches
  const row1 = [images[0], images[2], images[4], images[6], images[0], images[1], images[3], images[5], images[7]];
  const row2 = [images[0], images[7], images[6], images[5], images[4], images[3], images[2], images[1], images[0]];
  const row3 = [images[4], images[3], images[0], images[1], images[7], images[5], images[0], images[2], images[6]];
</script>

<div class="marquee-container" id="portfolio">
  <div class="marquee-header">
    <h2>The Portfolio</h2>
    <p>Capturing the convergence of technology and luxury through cinematic storytelling.</p>
  </div>

  <!-- Row 1: Right -->
  <div class="marquee-row">
    <div class="marquee-track right">
      {#each [...row1, ...row1] as img}
        <div class="marquee-item"><img src={img} alt="Premium Event" loading="lazy" /></div>
      {/each}
    </div>
  </div>

  <!-- Row 2: Left -->
  <div class="marquee-row">
    <div class="marquee-track left">
      {#each [...row2, ...row2] as img}
        <div class="marquee-item"><img src={img} alt="Premium Event" loading="lazy" /></div>
      {/each}
    </div>
  </div>

  <!-- Row 3: Right -->
  <div class="marquee-row">
    <div class="marquee-track right">
      {#each [...row3, ...row3] as img}
        <div class="marquee-item"><img src={img} alt="Premium Event" loading="lazy" /></div>
      {/each}
    </div>
  </div>
</div>

<style>
  .marquee-container {
    padding: 6rem 0;
    overflow: hidden;
    background: var(--bg-color);
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    position: relative;
    z-index: 10;
  }
  
  /* Gradient masks to fade edges */
  .marquee-container::before,
  .marquee-container::after {
    content: '';
    position: absolute;
    top: 0;
    width: 200px;
    height: 100%;
    z-index: 2;
    pointer-events: none;
  }
  .marquee-container::before {
    left: 0;
    background: linear-gradient(to right, var(--bg-color), transparent);
  }
  .marquee-container::after {
    right: 0;
    background: linear-gradient(to left, var(--bg-color), transparent);
  }

  .marquee-header {
    text-align: center;
    margin-bottom: 2rem;
    position: relative;
    z-index: 10;
  }
  .marquee-header h2 {
    font-size: 2.5rem;
    margin-bottom: 1rem;
  }
  .marquee-header p {
    color: var(--text-secondary);
  }

  .marquee-row {
    position: relative;
    width: 100vw;
    height: 280px;
    overflow: hidden;
  }
  
  .marquee-track {
    display: flex;
    gap: 1.5rem;
    width: max-content;
    position: absolute;
    top: 0;
    will-change: transform;
  }
  
  .marquee-track.left {
    animation: scroll-left 50s linear infinite;
  }
  
  .marquee-track.right {
    animation: scroll-right 50s linear infinite;
  }
  
  .marquee-track:hover {
    animation-play-state: paused;
  }
  
  .marquee-item {
    width: 400px;
    height: 280px;
    border-radius: 8px;
    overflow: hidden;
    flex-shrink: 0;
    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
    background: #eaeaea; /* placeholder color while loading */
  }
  
  .marquee-item img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1);
  }
  
  .marquee-item:hover img {
    transform: scale(1.08);
  }

  @keyframes scroll-left {
    0% { transform: translateX(0); }
    100% { transform: translateX(calc(-50% - 0.75rem)); }
  }
  
  @keyframes scroll-right {
    0% { transform: translateX(calc(-50% - 0.75rem)); }
    100% { transform: translateX(0); }
  }
  
  @media (max-width: 1024px) {
    .marquee-container::before,
    .marquee-container::after {
      width: 100px;
    }
  }

  @media (max-width: 768px) {
    .marquee-container {
      padding: 4rem 0;
    }
    .marquee-row { 
      height: 200px; 
    }
    .marquee-item { 
      width: 280px; 
      height: 200px; 
    }
    .marquee-container::before,
    .marquee-container::after {
      width: 40px;
    }
  }
</style>
