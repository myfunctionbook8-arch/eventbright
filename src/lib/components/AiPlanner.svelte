<script lang="ts">
  import { onMount } from 'svelte';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
  import ImageMarquee from './ImageMarquee.svelte';
  import vendorsData from '../../../vendors.json';

  let formCard: HTMLElement;
  let isGenerating = $state(false);
  let showResults = $state(false);

  let selectedCategory = $state('');
  let selectedCity = $state('');
  let matchedVendors = $state<any[]>([]);

  const uniqueCategories = [...new Set(vendorsData.map(v => v.Category))].filter(Boolean).sort();
  const allLocations = vendorsData.flatMap(v => v.Location.split(',').map(l => l.trim())).filter(Boolean);
  const uniqueCities = [...new Set(allLocations)].sort();

  function handleGenerate() {
    isGenerating = true;
    showResults = false;
    
    matchedVendors = vendorsData.filter(v => {
      const matchCategory = selectedCategory === '' || v.Category === selectedCategory;
      const matchCity = selectedCity === '' || v.Location.split(',').map(l=>l.trim()).includes(selectedCity) || v.Location === 'Anywhere In India';
      return matchCategory && matchCity;
    }).map(v => ({ ...v, revealed: false, contacting: false }));

    setTimeout(() => {
      isGenerating = false;
      showResults = true;
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }, 3000);
  }

  onMount(() => {
    if (typeof window !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);

      // Form card slide up
      gsap.fromTo(formCard,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: {
            trigger: '.hero-section', start: 'top 75%', toggleActions: 'play reverse play reverse'
        }}
      );

    }
  });
</script>

<div class="page-container">
  <div class="hero-wrapper">
    <section class="hero-section">
      <div class="hero-content">
      <span class="eyebrow">PRECISION PLANNING</span>
      <h1>AI Powered<br/>Budget<br/>Matching</h1>
      <p>
        Our neural intelligence engine cross-references millions of luxury data points to curate a celebration that balances opulence with strategic investment.
      </p>
    </div>
    
    <div class="form-card" bind:this={formCard}>
      <div class="form-row">
        <div class="input-group">
          <label>EVENT TYPE / CATEGORY</label>
          <select bind:value={selectedCategory}>
            <option value="">All Categories</option>
            {#each uniqueCategories as category}
              <option value={category}>{category}</option>
            {/each}
          </select>
        </div>
        <div class="input-group">
          <label>CITY</label>
          <select bind:value={selectedCity}>
            <option value="">All Cities</option>
            {#each uniqueCities as city}
              <option value={city}>{city}</option>
            {/each}
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="input-group">
          <label>GUEST COUNT</label>
          <input type="text" value="150" />
        </div>
        <div class="input-group">
          <label>TARGET BUDGET</label>
          <input type="text" value="1,50,000" />
        </div>
      </div>

      <div class="input-group">
        <label>ESSENTIAL SERVICES</label>
        <div class="tags-container">
          <button class="service-tag active">Mixology</button>
          <button class="service-tag">Aerial Performance</button>
          <button class="service-tag active">Floral Sculptures</button>
          <button class="service-tag">Private Jet Logistics</button>
        </div>
      </div>
      <button class="btn-primary full-width generate-btn" on:click={handleGenerate}>✨ GENERATE AI OPTIMIZATION</button>
    </div>
  </section>
  </div>

  {#if showResults}
    <section id="results-section" class="results-section">
      <div class="section-header-center">
        <span class="eyebrow">AI OPTIMIZATION COMPLETE</span>
        <h2>Curated Vendor Matches</h2>
        <div class="accent-line"></div>
        <p class="results-summary">Found {matchedVendors.length} elite partners matching your criteria.</p>
      </div>

      <div class="vendor-grid">
        {#each matchedVendors as vendor, i}
          <div class="vendor-result-card">
            <div class="vendor-result-header">
              <span class="img-badge gold" style="position: relative; display: inline-block; top: 0; right: 0; margin-bottom: 1rem;">{vendor.Category}</span>
              <h3>{vendor['Vendor Name']}</h3>
            </div>
            
            <div class="vendor-result-body">
              <p class="vendor-location">📍 {vendor.Location ? vendor.Location.split(',').map(s => s.trim()).join(', ') : 'Various Locations'}</p>
              
              {#if vendor.revealed}
                <div class="revealed-details">
                  <a href={`/vendor/${encodeURIComponent(vendor['Vendor Name'])}`} target="_blank" class="btn-outline full-width">View Full Profile</a>
                </div>
              {:else if vendor.contacting}
                <div class="connect-form">
                  <input type="text" placeholder="Your Name" />
                  <input type="text" placeholder="Phone Number" />
                  <button class="btn-primary full-width" on:click={() => { matchedVendors[i].revealed = true; matchedVendors[i].contacting = false; }}>Submit to Reveal Details</button>
                </div>
              {:else}
                <button class="btn-outline full-width" on:click={() => matchedVendors[i].contacting = true}>Connect to Reveal</button>
              {/if}
            </div>
          </div>
        {/each}
      </div>
    </section>
  {/if}

  <ImageMarquee />

  <section class="tier-section">
    <div class="tier-card">
      <div class="tier-info">
        <span class="eyebrow">RECOMMENDED PACKAGE</span>
        <h2>The Lumina Tier</h2>
        <p>Our AI has compiled the most efficient path to your vision. This package consolidates your primary vendor needs into a singular, managed ecosystem with a 15% efficiency discount.</p>
        <ul class="features-list">
          <li>Concierge Planning & On-site Management</li>
          <li>Priority booking with elite vendors</li>
          <li>Global Logistics & Guest Travel HQ</li>
        </ul>
      </div>
      <div class="tier-price">
        <span class="card-label center">INVESTMENT RANGE</span>
        <div class="price-range">
          $115k - <br/>$140k
        </div>
        <p class="price-desc">Inclusive of all identified services and AI-optimized fees.</p>
        <button class="btn-primary full-width" on:click={() => document.getElementById('contact')?.scrollIntoView({behavior: 'smooth'})}>SECURE PACKAGE PORTFOLIO</button>
      </div>
    </div>
  </section>
</div>

{#if isGenerating}
  <div class="simple-loader-overlay">
    <div class="simple-loader-modal">
      <div class="loader-logo-container">
        <img src="/loader.png" alt="Loading..." class="loader-logo" />
      </div>
      <div class="progress-bar">
        <div class="progress-fill"></div>
      </div>
      <p class="simple-loader-text">Analyzing your requirements...</p>
    </div>
  </div>
{/if}

<style>
  /* Simple Loader Overlay */
  .simple-loader-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(4px);
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .simple-loader-modal {
    background: #ffffff;
    width: 90%;
    max-width: 400px;
    border-radius: 8px;
    padding: 3rem 2rem;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    text-align: center;
  }
  .loader-logo-container {
    display: flex;
    justify-content: center;
    margin-bottom: 1.5rem;
  }
  .loader-logo {
    width: 70px;
    height: auto;
    animation: loader-spin 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }
  @keyframes loader-spin {
    0% { transform: rotate(0deg) scale(0.9); opacity: 0.7; }
    50% { transform: rotate(180deg) scale(1.1); opacity: 1; }
    100% { transform: rotate(360deg) scale(0.9); opacity: 0.7; }
  }
  .progress-bar {
    width: 80%;
    height: 3px;
    background-color: #f0f0f0;
    border-radius: 2px;
    overflow: hidden;
    margin: 0 auto 1.5rem auto;
  }
  .progress-fill {
    height: 100%;
    background-color: var(--accent-gold);
    width: 0%;
    animation: fill-bar 3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  }
  @keyframes fill-bar {
    0% { width: 0%; }
    100% { width: 100%; }
  }
  .simple-loader-text {
    color: #666666;
    font-size: 0.95rem;
    letter-spacing: 0.5px;
    font-family: var(--font-sans);
    margin: 0;
  }

  /* Typography */
  .eyebrow {
    font-size: 0.75rem;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: var(--accent-gold);
    margin-bottom: 1.5rem;
    display: block;
  }
  .card-label {
    font-size: 0.7rem;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--text-secondary);
    display: block;
    margin-bottom: 1rem;
  }
  .card-label.center {
    text-align: center;
  }
  
  /* Layout Sections */
  section {
    padding: 6rem 4rem;
    max-width: 1400px;
    margin: 0 auto;
  }

  /* Hero / Form */
  .hero-wrapper {
    background-image: linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0) 100%), url('/hero-bg.png');
    background-size: cover;
    background-position: center;
    position: relative;
    border-bottom: 1px solid var(--card-border, #eaeaea);
  }
  .hero-section {
    display: flex;
    gap: 4rem;
    align-items: center;
    min-height: 85vh;
  }
  .hero-content {
    flex: 1;
  }
  .hero-content h1 {
    font-size: 4.5rem;
    margin-bottom: 1.5rem;
    line-height: 1.1;
    color: white;
  }
  .hero-content p {
    color: rgba(255, 255, 255, 0.85);
    font-size: 1.1rem;
    max-width: 450px;
  }
  .form-card {
    flex: 1.2;
    background-color: var(--card-bg, #ffffff);
    border: 1px solid var(--card-border, #eaeaea);
    padding: 3rem;
    border-radius: 4px;
    box-shadow: 0 25px 50px rgba(0,0,0,0.25);
  }
  .form-row {
    display: flex;
    gap: 1.5rem;
    margin-bottom: 1.5rem;
  }
  .input-group {
    flex: 1;
    margin-bottom: 1.5rem;
  }
  .input-group label {
    font-size: 0.7rem;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: var(--text-secondary);
    display: block;
    margin-bottom: 0.5rem;
  }
  .input-group input, .input-group select {
    width: 100%;
    background-color: transparent;
    border: none;
    border-bottom: 1px solid var(--card-border);
    padding: 0.75rem 0;
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: 1rem;
    outline: none;
  }
  .input-group select {
    appearance: none;
    cursor: pointer;
  }
  .tags-container {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .service-tag {
    background: transparent;
    border: 1px solid var(--card-border);
    color: var(--text-secondary);
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.8rem;
    cursor: pointer;
    transition: all 0.3s ease;
  }
  .service-tag:hover {
    border-color: var(--text-primary);
    color: var(--text-primary);
  }
  .service-tag.active {
    border-color: var(--accent-gold);
    color: var(--accent-gold);
  }
  .generate-btn {
    margin-top: 1rem;
    padding: 1rem;
    letter-spacing: 1px;
  }



  /* Portfolio */
  .gallery {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 300px);
    gap: 1.5rem;
  }
  .gallery-item {
    background-color: var(--card-bg);
    border-radius: 4px;
    overflow: hidden;
    position: relative;
    border: 1px solid var(--card-border);
  }
  .gallery-item img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s ease;
  }
  .gallery-item:hover img {
    transform: scale(1.03);
  }
  .gallery-item.large {
    grid-row: span 2;
  }

  /* Vendors */
  .section-header-center {
    text-align: center;
    margin-bottom: 4rem;
  }
  .section-header-center h2 {
    font-size: 2.5rem;
  }
  .accent-line {
    width: 60px;
    height: 2px;
    background-color: var(--accent-gold);
    margin: 1rem auto 0;
  }
  .vendor-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem;
  }
  .vendor-card {
    height: 250px;
    border-radius: 4px;
    overflow: hidden;
    position: relative;
  }
  .vendor-img {
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
    position: relative;
  }
  .img-badge {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: rgba(0,0,0,0.6);
    backdrop-filter: blur(4px);
    border: 1px solid var(--accent-gold);
    color: var(--accent-gold);
    padding: 0.3rem 0.8rem;
    font-size: 0.65rem;
    letter-spacing: 1px;
    border-radius: 2px;
  }
  .img-badge.gold {
    background: var(--accent-gold);
    color: black;
  }

  /* Tier */
  .tier-card {
    background: linear-gradient(145deg, #ffffff 0%, #f3f4f6 100%);
    border: 1px solid var(--card-border);
    box-shadow: 0 10px 40px rgba(0,0,0,0.05);
    border-radius: 4px;
    padding: 4rem;
    display: flex;
    gap: 4rem;
    align-items: center;
  }
  .tier-info {
    flex: 1.5;
  }
  .tier-info h2 {
    font-size: 3rem;
    margin-bottom: 1rem;
  }
  .tier-info p {
    color: var(--text-secondary);
    font-size: 1.05rem;
    margin-bottom: 2rem;
    max-width: 500px;
  }
  .features-list {
    list-style: none;
    padding: 0;
  }
  .features-list li {
    position: relative;
    padding-left: 2rem;
    margin-bottom: 1rem;
    font-size: 0.95rem;
  }
  .features-list li::before {
    content: '✓';
    position: absolute;
    left: 0;
    color: var(--accent-gold);
    font-weight: bold;
    background: var(--accent-glow);
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    font-size: 0.7rem;
  }
  .tier-price {
    flex: 1;
    background-color: var(--bg-color);
    border: 1px solid var(--card-border);
    padding: 3rem;
    text-align: center;
    border-radius: 4px;
  }
  .price-range {
    font-family: var(--font-serif);
    font-size: 3.5rem;
    color: var(--accent-gold);
    line-height: 1.1;
    margin: 1.5rem 0;
  }
  .price-desc {
    font-size: 0.8rem;
    color: var(--text-secondary);
    margin-bottom: 2rem;
  }
  
  .full-width { width: 100%; }

  @media (max-width: 1024px) {
    .hero-section {
      flex-direction: column;
    }

    .tier-card {
      flex-direction: column;
    }
    .vendor-grid {
      grid-template-columns: 1fr;
    }
    .gallery {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 768px) {
    section, .results-section {
      padding: 4rem 1.5rem !important;
    }
    .form-card, .tier-card, .vendor-result-card {
      padding: 2rem 1.5rem !important;
    }
    .hero-wrapper {
      background-image: linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.7) 100%), url('/hero-bg-mobile.jpg');
      background-size: cover;
      background-position: center;
    }
    .hero-content h1 {
      font-size: 3.2rem;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }
    .gallery {
      display: flex;
      flex-direction: row;
      overflow-x: auto;
      overflow-y: hidden;
      scroll-snap-type: x mandatory;
      gap: 1rem;
      padding-bottom: 1rem; /* For scrollbar */
      /* Hide scrollbar */
      -ms-overflow-style: none;  /* IE and Edge */
      scrollbar-width: none;  /* Firefox */
    }
    .gallery::-webkit-scrollbar {
      display: none;
    }
    .gallery-item {
      flex: 0 0 85vw;
      height: 350px;
      scroll-snap-align: center;
    }
    .gallery-item.large {
      grid-row: auto;
    }
  }

  /* Vendor Results Styles */
  .results-section {
    padding: 6rem 4rem;
    max-width: 1400px;
    margin: 0 auto;
  }
  .vendor-result-card {
    background-color: var(--card-bg, #ffffff);
    border: 1px solid var(--card-border, #eaeaea);
    border-radius: 4px;
    padding: 2rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 380px;
    height: auto;
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }
  .vendor-result-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  }
  .vendor-result-header {
    margin-bottom: 1.5rem;
  }
  .vendor-result-header h3 {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
    line-height: 1.2;
    color: var(--text-primary);
    word-wrap: break-word;
    overflow-wrap: break-word;
  }
  .vendor-location {
    color: var(--text-secondary, #666);
    font-size: 0.9rem;
    margin-bottom: 1.5rem;
  }
  .connect-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 1rem;
  }
  .connect-form input {
    background-color: transparent;
    border: 1px solid var(--card-border, #eaeaea);
    padding: 0.75rem 1rem;
    border-radius: 4px;
    font-family: var(--font-sans);
    font-size: 0.9rem;
    outline: none;
    color: var(--text-primary);
  }
  .connect-form input:focus {
    border-color: var(--accent-gold, #d4af37);
  }
  .revealed-details {
    background-color: rgba(212, 175, 55, 0.05);
    padding: 1.5rem;
    border-radius: 4px;
    border: 1px solid var(--card-border, #eaeaea);
  }
  .revealed-details p {
    margin-bottom: 0.5rem;
    font-size: 0.9rem;
    color: var(--text-primary);
  }
  .btn-outline {
    background: transparent;
    border: 1px solid var(--accent-gold, #d4af37);
    color: var(--accent-gold, #d4af37);
    padding: 0.75rem 1.5rem;
    cursor: pointer;
    text-align: center;
    display: inline-block;
    text-decoration: none;
    transition: all 0.3s ease;
    border-radius: 4px;
    font-family: var(--font-sans);
    letter-spacing: 1px;
    text-transform: uppercase;
    font-size: 0.8rem;
    font-weight: bold;
  }
  .btn-outline:hover {
    background: var(--accent-gold, #d4af37);
    color: #000;
  }
  .results-summary {
    color: var(--text-secondary);
    font-size: 1.1rem;
    margin-top: 1rem;
  }
</style>
