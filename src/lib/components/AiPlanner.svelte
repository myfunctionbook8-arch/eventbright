<script lang="ts">
  import { onMount } from 'svelte';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
  import ImageMarquee from './ImageMarquee.svelte';
  import Intimate from './Intimate.svelte';
  import vendorsData from '$lib/vendors.json';

  let formCard: HTMLElement;
  let isGenerating = $state(false);
  let showResults = $state(false);

  let selectedBudgetTier = $state('');
  let selectedCity = $state('');
  let selectedTradition = $state('');
  let matchedVendors = $state<any[]>([]);

  const allLocations = vendorsData.flatMap(v => v.Location.split(',').map(l => l.trim())).filter(Boolean);
  const uniqueCities = [...new Set(allLocations)].sort();

  let essentialServices = [
    { name: 'Photography', basePackage: ['budget', 'moderate', 'semi-premium', 'premium', 'luxury'], price: 15000 },
    { name: 'Catering', basePackage: ['budget', 'moderate', 'semi-premium', 'premium', 'luxury'], price: 25000 },
    { name: 'Stage Decoration', basePackage: ['budget', 'moderate', 'semi-premium', 'premium', 'luxury'], price: 20000 },
    { name: 'Makeup', basePackage: ['moderate', 'semi-premium', 'premium', 'luxury'], price: 10000 },
    { name: 'Fusion / DJ', basePackage: ['semi-premium', 'premium', 'luxury'], price: 12000 },
    { name: 'Mixology', basePackage: ['semi-premium', 'premium', 'luxury'], price: 15000 },
    { name: 'Floral Sculptures', basePackage: ['premium', 'luxury'], price: 30000 },
    { name: 'Aerial Performance', basePackage: ['premium', 'luxury'], price: 50000 },
    { name: 'Private Jet Logistics', basePackage: ['luxury'], price: 150000 },
  ];

  let addedServices = $state<string[]>([]);
  let serviceStatusMessage = $state('');

  function toggleService(serviceName: string) {
    if (addedServices.includes(serviceName)) {
      addedServices = addedServices.filter(s => s !== serviceName);
      serviceStatusMessage = '';
    } else {
      const service = essentialServices.find(s => s.name === serviceName);
      if (!selectedBudgetTier) {
        serviceStatusMessage = "Please select a budget option first.";
        return;
      }
      
      if (selectedBudgetTier === 'intimate') {
        serviceStatusMessage = `⚠️ Intimate Wedding is an exclusive EventBright full-service package. Individual services cannot be modified.`;
        return;
      }
      
      if (service && service.basePackage.includes(selectedBudgetTier)) {
         return; // Already included in package
      }
      
      if (selectedBudgetTier === 'budget') {
        serviceStatusMessage = `⚠️ ${serviceName} cannot be accommodated. Budget tier only includes Catering, Photography, and Stage Decoration.`;
      } else if (selectedBudgetTier === 'moderate') {
        serviceStatusMessage = `⚠️ ${serviceName} cannot be accommodated. Moderate tier only includes Budget services + Makeup.`;
      } else {
        addedServices = [...addedServices, serviceName];
        serviceStatusMessage = `✅ ${serviceName} has been accommodated successfully!`;
      }
    }
  }

  let basePrice = $derived.by(() => {
    switch (selectedBudgetTier) {
      case 'budget': return 25000;
      case 'moderate': return 100000;
      case 'semi-premium': return 300000;
      case 'premium': return 1000000;
      case 'luxury': return 2000000;
      case 'intimate': return 150000;
      default: return 0;
    }
  });
  
  let totalPrice = $derived(basePrice + addedServices.reduce((sum, serviceName) => {
    const s = essentialServices.find(s => s.name === serviceName);
    return sum + (s ? s.price : 0);
  }, 0));


  let suggestedVendors = $derived.by(() => {
    if (selectedBudgetTier === 'intimate') {
      return [{ name: "EventBright", category: "Exclusive Partner", details: "For Intimate Weddings, EventBright exclusively handles all aspects of your event to ensure a flawless, unified experience." }];
    }
    return [
      { name: "Lumina Studio", category: "Photography", details: "Premium photo & video coverage. Includes 10-hour coverage, drone shots, and full edited album." },
      { name: "Royal Feasts", category: "Catering", details: "Multi-course luxury dinner setup with custom menu options and live cooking stations." },
      { name: "Floral Extravaganza", category: "Stage Decoration", details: "Bespoke stage designs with imported florals, premium lighting, and custom backdrops." },
      { name: "Glamour Glow", category: "Makeup", details: "Bridal and party makeup by senior artists with trial sessions and touch-ups included." }
    ];
  });

  let expandedVendor = $state('');

  function handleGenerate() {
    isGenerating = true;
    showResults = false;
    
    matchedVendors = vendorsData.filter(v => {
      const matchCity = selectedCity === '' || v.Location.split(',').map(l=>l.trim()).includes(selectedCity) || v.Location === 'Anywhere In India';
      return matchCity;
    }).map(v => ({ ...v, revealed: false, contacting: false })).slice(0, 6);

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

      gsap.fromTo(formCard,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: {
            trigger: '.hero-section', start: 'top 75%'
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
          <label>BUDGET OPTIONS</label>
          <select bind:value={selectedBudgetTier}>
            <option value="">Select Option</option>
            <option value="budget">Budget</option>
            <option value="moderate">Moderate</option>
            <option value="semi-premium">Semi Premium</option>
            <option value="premium">Premium</option>
            <option value="luxury">Luxury</option>
            <option value="intimate">Intimate Wedding</option>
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
          <label>CULTURAL PREFERENCE</label>
          <select bind:value={selectedTradition}>
            <option value="">Any Tradition</option>
            <option value="hindu">Hindu</option>
            <option value="islamic">Islamic</option>
            <option value="sikh">Sikh</option>
            <option value="christian">Christian</option>
            <option value="jain">Jain</option>
            <option value="intercultural">Intercultural / Fusion</option>
          </select>
        </div>
        <div class="input-group">
          <label>GUEST COUNT</label>
          <input type="text" value="150" />
        </div>
        <div class="input-group">
          <label>ESTIMATED VENDOR COSTS</label>
          <input type="text" placeholder="Enter estimated budget (e.g. ₹5,00,000)" />
        </div>
      </div>

      <div class="input-group">
        <label>ESSENTIAL SERVICES</label>
        <div class="tags-container">
          {#each essentialServices as service}
            <button 
              class="service-tag {selectedBudgetTier && service.basePackage.includes(selectedBudgetTier) ? 'active-gold' : addedServices.includes(service.name) ? 'active' : ''}" 
              on:click={() => toggleService(service.name)}
              disabled={selectedBudgetTier && service.basePackage.includes(selectedBudgetTier)}
            >
              {service.name}
            </button>
          {/each}
        </div>
        {#if serviceStatusMessage}
          <p class="service-status">{serviceStatusMessage}</p>
        {/if}
      </div>

      {#if selectedBudgetTier}
        <div class="suggested-vendors-section">


          <label class="section-label" style="margin-top: 2rem;">PRELIMINARY VENDOR SUGGESTIONS</label>
          <p class="preliminary-note">Please note that these vendor recommendations are only preliminary suggestions. The final and fully optimized vendor selection will be displayed after the AI Optimization process is completed.</p>
          <div class="vendors-accordion">
            {#each suggestedVendors as vendor}
              <div class="accordion-item">
                <button class="accordion-header" on:click={() => expandedVendor = expandedVendor === vendor.name ? '' : vendor.name}>
                  {vendor.category}: {vendor.name} 
                  <span class="icon">{expandedVendor === vendor.name ? '−' : '+'}</span>
                </button>
                {#if expandedVendor === vendor.name}
                  <div class="accordion-content">
                    <p>{vendor.details}</p>
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        </div>
      {/if}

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
          <div class="vendor-result-card white-gold-theme">
            <div class="vrc-top-bar">
              <div class="vrc-category">
                <span class="vrc-icon">
                  {#if vendor.Category === 'Catering'}🍽
                  {:else if vendor.Category === 'Stage Decoration' || vendor.Category === 'Decors'}✨
                  {:else if vendor.Category === 'Photography & Videography' || vendor.Category === 'Photography'}📸
                  {:else if vendor.Category === 'Music / Band' || vendor.Category === 'Fusion'}🎵
                  {:else}🏢{/if}
                </span>
                <span class="vrc-cat-name">{vendor.Category.toUpperCase()}</span>
              </div>
              <div class="vrc-budget-matched">✓ Budget matched</div>
            </div>
            
            <div class="vrc-main-info">
              <div class="vrc-details">
                <h3>{vendor['Vendor Name']}</h3>
                <p class="vrc-subtitle">{vendor.Location ? vendor.Location.split(',').map(s => s.trim()).join(', ') : 'Various Locations'}</p>
                <div class="vrc-rating">
                  <span class="vrc-stars">★★★★★</span>
                  <span class="vrc-events">52 events done</span>
                </div>
              </div>
              <div class="vrc-price-box">
                <span class="vrc-strikethrough">₹85 per plate</span>
                <span class="vrc-main-price">₹85,000</span>
                <span class="vrc-price-subtext">200 guests × ₹425</span>
              </div>
            </div>

            <div class="vrc-tags">
              {#if vendor.Services}
                {#each vendor.Services.split(',').slice(0,4) as service}
                  <span class="vrc-tag">{service.trim()}</span>
                {/each}
              {:else}
                 <span class="vrc-tag">Premium</span>
                 <span class="vrc-tag">Verified</span>
              {/if}
            </div>

            <div class="vrc-vendor-actions">
              <button class="vrc-btn-outline" on:click={() => matchedVendors[i].contacting = true}>View Menu</button>
              <button class="vrc-btn-dark">Change Vendor ↓</button>
            </div>

            {#if vendor.contacting}
              <div class="connect-form" style="margin-top: 0.5rem;">
                <input type="text" placeholder="Your Name" />
                <input type="text" placeholder="Phone Number" />
                <button class="vrc-btn-gold full-width" on:click={() => { matchedVendors[i].revealed = true; matchedVendors[i].contacting = false; }}>Submit to Reveal</button>
              </div>
            {/if}
            
            <div class="vrc-booking-actions" style="margin-top: 1rem;">
              <a href="https://wa.me/YOUR_NUMBER_HERE" target="_blank" class="vrc-btn-green full-width" style="text-decoration:none; display:flex;">💬 Discuss this package on WhatsApp</a>
            </div>
          </div>
        {/each}
      </div>
    </section>
  {/if}

  <div id="intimate">
    <Intimate />
  </div>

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

  .white-gold-theme {
    background-color: #ffffff !important;
    border: 1px solid #e0e0e0 !important;
    border-radius: 8px !important;
    padding: 1.5rem !important;
    color: #333333;
    font-family: var(--font-sans, sans-serif);
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  }
  .vrc-top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #f0f0f0;
    padding-bottom: 0.75rem;
  }
  .vrc-category {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--accent-gold, #d4af37);
    font-weight: 600;
    font-size: 0.85rem;
    letter-spacing: 1px;
  }
  .vrc-budget-matched {
    color: #2e7d32;
    font-size: 0.8rem;
    font-weight: 600;
  }
  .vrc-main-info {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }
  .vrc-details h3 {
    font-size: 1.25rem;
    color: #1a1a1a;
    margin: 0 0 0.25rem 0;
  }
  .vrc-subtitle {
    color: #666666;
    font-size: 0.85rem;
    margin: 0 0 0.5rem 0;
  }
  .vrc-rating {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
    color: #666666;
  }
  .vrc-stars {
    color: var(--accent-gold, #d4af37);
    letter-spacing: 2px;
  }
  .vrc-price-box {
    background-color: #f8f9fa;
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    padding: 0.75rem 1rem;
    text-align: right;
    min-width: 120px;
  }
  .vrc-strikethrough {
    display: block;
    color: #999999;
    text-decoration: line-through;
    font-size: 0.75rem;
    margin-bottom: 0.15rem;
  }
  .vrc-main-price {
    display: block;
    color: var(--accent-gold, #d4af37);
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 0.15rem;
  }
  .vrc-price-subtext {
    display: block;
    color: #666666;
    font-size: 0.7rem;
  }
  .vrc-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .vrc-tag {
    background-color: #f0f0f0;
    color: #333333;
    padding: 0.35rem 0.75rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 500;
  }
  .vrc-vendor-actions {
    display: flex;
    gap: 1rem;
  }
  .vrc-btn-outline {
    flex: 1;
    background: transparent;
    border: 1px solid var(--accent-gold, #d4af37);
    color: var(--accent-gold, #d4af37);
    padding: 0.6rem;
    border-radius: 4px;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }
  .vrc-btn-outline:hover {
    background: var(--accent-gold, #d4af37);
    color: #000;
  }
  .vrc-btn-dark {
    flex: 1;
    background: #333333;
    border: 1px solid #333333;
    color: #ffffff;
    padding: 0.6rem;
    border-radius: 4px;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }
  .vrc-btn-dark:hover {
    background: #1a1a1a;
  }
  .vrc-booking-actions {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .vrc-btn-gold {
    background: var(--accent-gold, #d4af37);
    border: none;
    color: #000000;
    padding: 0.8rem;
    border-radius: 4px;
    font-size: 0.9rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
  }
  .vrc-btn-gold:hover {
    background: #b8962e;
  }
  .vrc-btn-green {
    background: #25D366;
    border: none;
    color: #ffffff;
    padding: 0.8rem;
    border-radius: 4px;
    font-size: 0.9rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }
  .vrc-btn-green:hover {
    background: #1da851;
  }

  /* Budget & Vendor UI Additions */
  .service-tag.active-gold {
    border-color: var(--accent-gold);
    color: #000;
    background-color: var(--accent-gold);
    font-weight: bold;
  }
  .service-tag:disabled {
    cursor: not-allowed;
    opacity: 0.9;
  }
  .computed-price {
    font-family: var(--font-serif);
    font-size: 1.5rem;
    color: var(--accent-gold);
    padding: 0.5rem 0;
    border-bottom: 1px solid var(--card-border);
  }
  .service-status {
    font-size: 0.85rem;
    margin-top: 1rem;
    color: var(--text-secondary);
    background: rgba(0,0,0,0.02);
    padding: 0.5rem 1rem;
    border-radius: 4px;
    border-left: 2px solid var(--accent-gold);
  }
  .suggested-vendors-section {
    margin: 2rem 0;
    padding-top: 2rem;
    border-top: 1px solid var(--card-border);
  }
  .section-label {
    font-size: 0.75rem;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--accent-gold);
    margin-bottom: 0.5rem;
    display: block;
    font-weight: bold;
  }
  .preliminary-note {
    font-size: 0.8rem;
    color: var(--text-secondary);
    margin-bottom: 1.5rem;
    line-height: 1.4;
    font-style: italic;
  }
  .vendors-accordion {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .accordion-item {
    border: 1px solid var(--card-border);
    border-radius: 4px;
    overflow: hidden;
  }
  .accordion-header {
    width: 100%;
    text-align: left;
    padding: 1rem;
    background: rgba(0,0,0,0.02);
    border: none;
    color: var(--text-primary);
    font-weight: bold;
    font-size: 0.9rem;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: background 0.3s ease;
  }
  .accordion-header:hover {
    background: rgba(0,0,0,0.05);
  }
  .accordion-content {
    padding: 1rem;
    background: #fff;
    font-size: 0.85rem;
    color: var(--text-secondary);
    line-height: 1.5;
    border-top: 1px solid var(--card-border);
  }
  .icon {
    font-size: 1.2rem;
    color: var(--accent-gold);
  }
  .package-breakdown-container {
    background-color: rgba(212, 175, 55, 0.03);
    border: 1px solid var(--accent-gold);
    border-radius: 4px;
    padding: 1.5rem;
    margin-bottom: 2rem;
  }
  .breakdown-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    margin-top: 1rem;
  }
  .breakdown-col h4 {
    color: var(--text-primary);
    font-size: 1rem;
    margin-bottom: 0.75rem;
    border-bottom: 1px dashed var(--card-border);
    padding-bottom: 0.5rem;
  }
  .breakdown-col ul {
    list-style: none;
    padding: 0;
    margin-bottom: 1.5rem;
  }
  .breakdown-col li {
    font-size: 0.85rem;
    color: var(--text-secondary);
    margin-bottom: 0.5rem;
    position: relative;
    padding-left: 1.2rem;
  }
  .breakdown-col li::before {
    content: '•';
    position: absolute;
    left: 0;
    color: var(--accent-gold);
  }
  @media (max-width: 768px) {
    .breakdown-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
