<script lang="ts">
  import { onMount } from 'svelte';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

  let packageRows: HTMLElement[] = [];

  onMount(() => {
    if (typeof window !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      
      packageRows.forEach((row, i) => {
        gsap.fromTo(row,
          { y: 80, opacity: 0 },
          { 
            y: 0, opacity: 1, duration: 1.2, ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 85%',
              toggleActions: 'play reverse play reverse'
            }
          }
        );
      });
    }
  });
</script>

<div class="page-container">
  <section class="packages-hero">
    <span class="eyebrow">THE ART OF CELEBRATION</span>
    <h1>Bespoke Wedding Architectures<br/>For The Discerning.</h1>
    <div class="accent-line"></div>
  </section>

  <section class="packages-list">
    <!-- Tier 01 -->
    <div class="package-row" bind:this={packageRows[0]}>
      <div class="package-img-container">
        <div class="package-img" style="background-image: url('https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=2098&auto=format&fit=crop')"></div>
      </div>
      <div class="package-details">
        <span class="eyebrow small">TIER 01</span>
        <h2>Budget Wedding</h2>
        <p class="desc">Curated simplicity for intimate gatherings where every detail is meticulously refined.</p>
        <div class="price">From $15,000</div>
        <ul class="features-list">
          <li>BOUTIQUE VENUE SELECTION</li>
          <li>ESSENTIAL FLORAL ARTISTRY</li>
          <li>4-HOUR CONCIERGE SUPPORT</li>
        </ul>
        <button class="btn-outline" on:click={() => document.getElementById('contact')?.scrollIntoView({behavior: 'smooth'})}>BOOK CONSULTATION</button>
      </div>
    </div>

    <!-- Tier 02 -->
    <div class="package-row reverse" bind:this={packageRows[1]}>
      <div class="package-details right-align">
        <span class="eyebrow small">TIER 02</span>
        <h2>Moderate Wedding</h2>
        <p class="desc">A seamless blend of scale and sophistication, designed for the modern socialite.</p>
        <div class="price">From $45,000</div>
        <ul class="features-list right">
          <li>FULL AI PLANNING INTEGRATION</li>
          <li>MULTI-COURSE CULINARY DESIGN</li>
          <li>CUSTOM LIGHTING & SOUNDSCAPES</li>
        </ul>
        <button class="btn-outline" on:click={() => document.getElementById('contact')?.scrollIntoView({behavior: 'smooth'})}>BOOK CONSULTATION</button>
      </div>
      <div class="package-img-container">
        <div class="package-img" style="background-image: url('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=2069&auto=format&fit=crop')"></div>
      </div>
    </div>

    <!-- Tier 03 -->
    <div class="package-row" bind:this={packageRows[2]}>
      <div class="package-img-container">
        <div class="package-img" style="background-image: url('https://images.unsplash.com/photo-1520854221256-17451cc331bf?q=80&w=2070&auto=format&fit=crop')"></div>
      </div>
      <div class="package-details">
        <span class="eyebrow small">TIER 03</span>
        <h2>Premium Wedding</h2>
        <p class="desc">The ultimate expression of luxury. A full-ecosystem experience with zero compromises.</p>
        <div class="price">Custom Quote</div>
        <ul class="features-list">
          <li>GLOBAL DESTINATION SCOUTING</li>
          <li>EXCLUSIVE VENDOR ECOSYSTEM</li>
          <li>24/7 DEDICATED CONCIERGE TEAM</li>
        </ul>
        <button class="btn-primary" on:click={() => document.getElementById('contact')?.scrollIntoView({behavior: 'smooth'})}>INQUIRE FOR LEGACY</button>
      </div>
    </div>
  </section>
</div>

<style>
  /* Typography */
  .eyebrow {
    font-size: 0.75rem;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: var(--accent-gold);
    margin-bottom: 1rem;
    display: block;
  }
  .eyebrow.small {
    font-size: 0.65rem;
    letter-spacing: 2px;
  }
  
  /* Layout Sections */
  section {
    padding: 2rem 4rem;
    max-width: 1400px;
    margin: 0 auto;
  }

  .packages-hero {
    margin-bottom: 4rem;
  }
  .packages-hero h1 {
    font-size: 3.5rem;
    margin-bottom: 2rem;
    max-width: 800px;
    line-height: 1.15;
  }
  .accent-line {
    width: 60px;
    height: 2px;
    background-color: var(--card-border);
  }

  .packages-list {
    display: flex;
    flex-direction: column;
    gap: 8rem;
    padding-bottom: 6rem;
  }
  
  .package-row {
    display: flex;
    gap: 6rem;
    align-items: center;
  }
  .package-row.reverse {
    flex-direction: row;
  }
  
  .package-img-container {
    flex: 1.2;
    height: 450px;
  }
  .package-img {
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
    border-radius: 4px;
    transition: transform 0.5s ease;
  }
  .package-row:hover .package-img {
    transform: scale(1.02);
  }

  .package-details {
    flex: 1;
  }
  .package-details.right-align {
    text-align: right;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }
  .package-details h2 {
    font-size: 2.5rem;
    margin-bottom: 1rem;
    font-style: italic;
  }
  .desc {
    color: var(--text-secondary);
    font-size: 1rem;
    margin-bottom: 2rem;
    max-width: 400px;
    line-height: 1.6;
  }
  .price {
    font-family: var(--font-serif);
    font-size: 2rem;
    color: var(--accent-gold);
    margin-bottom: 1.5rem;
  }
  
  .features-list {
    list-style: none;
    padding: 0;
    margin-bottom: 2.5rem;
  }
  .features-list li {
    font-size: 0.75rem;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--text-primary);
    margin-bottom: 1rem;
    position: relative;
    padding-left: 1.5rem;
  }
  .features-list.right li {
    padding-left: 0;
    padding-right: 1.5rem;
  }
  .features-list li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 12px;
    height: 12px;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'%3E%3C/circle%3E%3Cpolyline points='16 12 12 8 8 12'%3E%3C/polyline%3E%3Cline x1='12' y1='16' x2='12' y2='8'%3E%3C/line%3E%3C/svg%3E") no-repeat center;
  }
  .features-list.right li::before {
    left: auto;
    right: 0;
  }
  
  .btn-outline {
    padding: 1rem 2rem;
    letter-spacing: 1px;
    font-size: 0.8rem;
  }
  .btn-primary {
    padding: 1rem 2rem;
    letter-spacing: 1px;
    font-size: 0.8rem;
  }

  @media (max-width: 1024px) {
    .packages-hero h1 {
      font-size: 2.8rem;
    }
    .package-row {
      flex-direction: column !important;
      gap: 3rem;
    }
    .package-img-container {
      width: 100%;
      height: 350px;
    }
    .package-details.right-align {
      text-align: left;
      align-items: flex-start;
    }
    .features-list.right li {
      padding-right: 0;
      padding-left: 1.5rem;
    }
    .features-list.right li::before {
      right: auto;
      left: 0;
    }
  }
</style>
