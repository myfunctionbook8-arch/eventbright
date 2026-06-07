<script lang="ts">
  import { onMount } from 'svelte';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

  onMount(() => {
    if (typeof window !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      
      gsap.from('.carbo-hero-content > *', {
        y: 30, opacity: 0, duration: 1, stagger: 0.2, ease: 'power3.out',
        scrollTrigger: { trigger: '.carbo-hero', start: 'top 80%' }
      });
      
      gsap.from('.catalog-item', {
        y: 40, opacity: 0, duration: 0.8, stagger: 0.15,
        scrollTrigger: { trigger: '.catalog', start: 'top 80%' }
      });
    }
  });

  const items = [
    { name: 'Plates', desc: 'Premium ceramic and porcelain plating for a refined dining aesthetic.', img: '/carbo/carbo_plates_1780811843278.png' },
    { name: 'Glasses', desc: 'Crystal stemware and elegant tumblers for every beverage service.', img: '/carbo/carbo_glasses_1780811855374.png' },
    { name: 'Spoons', desc: 'Polished silverware spoons to complement your tablescape.', img: '/carbo/carbo_spoons_1780811864624.png' },
    { name: 'Forks', desc: 'Exquisite, weighty forks designed for both aesthetics and ergonomics.', img: '/carbo/carbo_forks_1780811877733.png' },
    { name: 'Bowls', desc: 'Versatile, high-end bowls for soups, salads, and luxury desserts.', img: '/carbo/carbo_bowls_1780811891130.png' },
    { name: 'Chafing Dishes', desc: 'Professional-grade chafing dishes to maintain optimal temperature with elegance.', img: '/carbo/carbo_chafing_1780811905636.png' },
    { name: 'Serving Trays', desc: 'Sleek, modern serving trays for seamless tableside service and presentation.', img: '/carbo/carbo_trays_1780811918092.png' }
  ];
</script>

<div class="carbo-page" id="carbo">
  <section class="carbo-hero">
    <div class="hero-overlay"></div>
    <div class="carbo-hero-content">
      <span class="eyebrow">CARBO RENTALS</span>
      <h2>Crockery &<br/>Borrowed Items.</h2>
      <p>Elevate your dining experience with our premium selection of flatware, glassware, and event serving essentials. Curated for flawless presentation.</p>
    </div>
  </section>

  <section class="catalog">
    <div class="section-header">
      <h2>The Collection</h2>
      <div class="accent-line"></div>
    </div>
    
    <div class="catalog-grid">
      {#each items as item}
        <div class="catalog-item">
          <div class="item-img" style="background-image: url('{item.img}');"></div>
          <div class="item-info">
            <h3>{item.name}</h3>
            <p>{item.desc}</p>
          </div>
        </div>
      {/each}
    </div>
  </section>
</div>

<style>
  .carbo-page {
    background-color: var(--bg-color);
    padding-top: 4rem;
  }
  .carbo-hero {
    position: relative;
    height: 65vh;
    display: flex;
    align-items: center;
    padding: 0 5%;
    background-image: url('/carbo/carbo_hero_1780811830028.png');
    background-size: cover;
    background-position: center;
    margin: 0 5%;
    border-radius: 8px;
    overflow: hidden;
  }
  .hero-overlay {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 100%);
    z-index: 1;
  }
  .carbo-hero-content {
    position: relative;
    z-index: 2;
    max-width: 700px;
    padding-left: 2rem;
  }
  .eyebrow {
    font-size: 0.8rem;
    letter-spacing: 3px;
    color: var(--accent-gold);
    text-transform: uppercase;
    display: block;
    margin-bottom: 1.5rem;
  }
  .carbo-hero-content h2 {
    font-size: 4rem;
    color: #fff;
    margin-bottom: 1.5rem;
    line-height: 1.1;
    font-style: italic;
    font-family: var(--font-serif);
  }
  .carbo-hero-content p {
    font-size: 1.15rem;
    color: rgba(255,255,255,0.85);
    line-height: 1.6;
  }

  .catalog {
    padding: 6rem 5%;
    max-width: 1400px;
    margin: 0 auto;
  }
  .section-header {
    text-align: center;
    margin-bottom: 5rem;
  }
  .section-header h2 {
    font-size: 3rem;
    color: var(--text-primary);
    margin-bottom: 1.5rem;
    font-style: italic;
  }
  .accent-line {
    height: 2px;
    width: 60px;
    background-color: var(--accent-gold);
    margin: 0 auto;
  }

  .catalog-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 3rem;
  }
  .catalog-item {
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 4px;
    overflow: hidden;
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }
  .catalog-item:hover {
    transform: translateY(-10px);
    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
  }
  .item-img {
    height: 250px;
    background-size: cover;
    background-position: center;
    border-bottom: 1px solid var(--card-border);
  }
  .item-info {
    padding: 2.5rem 2rem;
  }
  .item-info h3 {
    font-size: 1.5rem;
    color: var(--accent-gold);
    margin-bottom: 1rem;
    letter-spacing: 1px;
  }
  .item-info p {
    color: var(--text-secondary);
    font-size: 0.95rem;
    line-height: 1.6;
  }

  @media (max-width: 768px) {
    .carbo-hero-content h2 {
      font-size: 3rem;
    }
    .carbo-hero {
      height: 50vh;
      margin: 0;
      border-radius: 0;
    }
    .carbo-hero-content {
      padding-left: 0;
    }
    .catalog {
      padding: 4rem 5%;
    }
  }
</style>
