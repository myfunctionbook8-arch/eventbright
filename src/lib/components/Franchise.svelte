<script lang="ts">
  import { onMount } from 'svelte';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
  import { toast } from '$lib/stores/toast';

  let statCards: HTMLElement[] = [];

  onMount(() => {
    if (typeof window !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);

      gsap.fromTo(statCards, 
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".franchise-section",
            start: "top 75%"
          }
        }
      );
    }
  });
</script>

<section class="franchise-section" id="franchise">
  <div class="content-wrapper">
    <div class="franchise-hero">
      <span class="eyebrow">GLOBAL EXPANSION</span>
      <h1 class="glow-text">Event Bright Franchise</h1>
      <p class="hero-desc">
        Join the global leaders in AI-enabled luxury event architecture. We provide the blueprint, the technology, and the prestige; you deliver the legacy.
      </p>
      <div class="hero-buttons">
        <a href="https://forms.gle/5oF7SF2KqQRMfMmLA" target="_blank" class="btn-primary" style="display:inline-flex; align-items:center; justify-content:center; text-decoration:none;">INQUIRE NOW</a>
        <button class="btn-outline" on:click={() => toast.show('Downloading Franchise Deck PDF...', 'info')}>DOWNLOAD FRANCHISE DECK ⏷</button>
      </div>
    </div>
    
    <div class="floating-stats">
      <div class="stat-card" bind:this={statCards[0]}>
        <span class="icon">📈</span>
        <div class="stat-info">
          <span class="label">PROJECTED ANNUAL ROI</span>
          <span class="value">28 - 34%</span>
        </div>
      </div>
      <div class="stat-card" bind:this={statCards[1]}>
        <span class="icon">🌍</span>
        <div class="stat-info">
          <span class="label">GLOBAL MARKETS ACTIVE</span>
          <span class="value">14 Nodes</span>
        </div>
      </div>
    </div>
  </section>

  <section class="services-section">
    <div class="section-header center">
      <h2><span class="gold-text">Services</span> We Offered</h2>
      <p>Elevating event experiences with our comprehensive suite of premium services.</p>
    </div>
    <div class="services-grid">
      <div class="service-card">
        <div class="service-img" style="background-image: url('https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="service-info">
          <h3>Catering</h3>
          <p>Bespoke culinary experiences tailored to your taste.</p>
        </div>
      </div>
      <div class="service-card">
        <div class="service-img" style="background-image: url('https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="service-info">
          <h3>Decors</h3>
          <p>Stunning floral and architectural event styling.</p>
        </div>
      </div>
      <div class="service-card">
        <div class="service-img" style="background-image: url('https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="service-info">
          <h3>Photography & Videography</h3>
          <p>Cinematic capture of your most precious moments.</p>
        </div>
      </div>
      <div class="service-card">
        <div class="service-img" style="background-image: url('https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="service-info">
          <h3>Auditorium / Venue</h3>
          <p>Exclusive access to premium halls and locations.</p>
        </div>
      </div>
      <div class="service-card">
        <div class="service-img" style="background-image: url('https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="service-info">
          <h3>Event Managers</h3>
          <p>Expert orchestration for flawless execution.</p>
        </div>
      </div>
      <div class="service-card">
        <div class="service-img" style="background-image: url('https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="service-info">
          <h3>Music / Band</h3>
          <p>World-class entertainment and live performances.</p>
        </div>
      </div>
      <div class="service-card">
        <div class="service-img" style="background-image: url('/car-rental.jpg')"></div>
        <div class="service-info">
          <h3>Luxury & Vintage Car Rental</h3>
          <p>Arrive in style with our premium fleet.</p>
        </div>
      </div>
      <div class="service-card">
        <div class="service-img" style="background-image: url('/destination-wedding.png')"></div>
        <div class="service-info">
          <h3>Destination Wedding Venues</h3>
          <p>Breathtaking locations for your perfect getaway event.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="listings-section">
    <div class="section-header center">
      <h2>Featured <span class="gold-text">Listings</span></h2>
      <p>Explore our exclusive portfolio of world-class venues.</p>
    </div>
    <div class="listings-grid">
      <div class="listing-card">
        <div class="listing-img" style="background-image: url('https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=800&auto=format&fit=crop');"></div>
        <div class="listing-info">
          <h3>The Grand Palace</h3>
          <p>Premium heritage venue</p>
        </div>
      </div>
      <div class="listing-card">
        <div class="listing-img" style="background-image: url('https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=800&auto=format&fit=crop');"></div>
        <div class="listing-info">
          <h3>Crystal Pavilion</h3>
          <p>Modern luxury ballroom</p>
        </div>
      </div>
    </div>
  </section>

  <section class="cities-section">
    <div class="section-header center">
      <h2>Cities We <span class="gold-text">Serve</span></h2>
      <p>Delivering luxury across iconic locations.</p>
    </div>
    <div class="cities-grid">
      <div class="city-card">
        <div class="city-img" style="background-image: url('https://images.unsplash.com/photo-1600096194534-95cf5ece04cf?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="city-name">Guruvayur</div>
      </div>
      <div class="city-card">
        <div class="city-img" style="background-image: url('/kannur.png')"></div>
        <div class="city-name">Kannur</div>
      </div>
      <div class="city-card">
        <div class="city-img" style="background-image: url('https://images.unsplash.com/photo-1593693411515-c20261bcad6e?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="city-name">Kasaragod</div>
      </div>
      <div class="city-card">
        <div class="city-img" style="background-image: url('/malapuram.png')"></div>
        <div class="city-name">Malapuram</div>
      </div>
      <div class="city-card">
        <div class="city-img" style="background-image: url('https://images.unsplash.com/photo-1596176530529-78163a4f7af2?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="city-name">Bangalore</div>
      </div>
      <div class="city-card">
        <div class="city-img" style="background-image: url('https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="city-name">Chennai</div>
      </div>
      <div class="city-card">
        <div class="city-img" style="background-image: url('https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="city-name">Cochin</div>
      </div>
      <div class="city-card">
        <div class="city-img" style="background-image: url('/thrissur.png')"></div>
        <div class="city-name">Thrissur</div>
      </div>
      <div class="city-card">
        <div class="city-img" style="background-image: url('/ernakulam.png')"></div>
        <div class="city-name">Ernakulam</div>
      </div>
      <div class="city-card">
        <div class="city-img" style="background-image: url('/coimbatore.png')"></div>
        <div class="city-name">Coimbatore</div>
      </div>
      <div class="city-card">
        <div class="city-img" style="background-image: url('https://images.unsplash.com/photo-1571536802807-30451e3955d8?q=80&w=800&auto=format&fit=crop')"></div>
        <div class="city-name">Trivandrum</div>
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
    display: block;
  }
  .eyebrow.small {
    font-size: 0.65rem;
    margin-bottom: 0.5rem;
  }
  .gold-text {
    color: var(--accent-gold);
  }
  .italic {
    font-style: italic;
  }
  
  /* Layout Sections */
  section {
    padding: 4rem;
    max-width: 1400px;
    margin: 0 auto;
  }

  /* Hero */
  .hero-section {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 4rem;
    position: relative;
    padding-bottom: 8rem;
  }
  .hero-content {
    max-width: 700px;
  }
  .hero-content h1 {
    font-size: 4.5rem;
    margin-bottom: 1.5rem;
    line-height: 1.1;
  }
  .hero-content p {
    color: var(--text-secondary);
    font-size: 1.1rem;
    margin-bottom: 2.5rem;
    line-height: 1.6;
  }
  .hero-buttons {
    display: flex;
    gap: 1.5rem;
  }
  
  .floating-stats {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    position: absolute;
    right: 4rem;
    bottom: 2rem;
  }
  .stat-card {
    background-color: var(--card-bg);
    border: 1px solid var(--card-border);
    padding: 1.5rem 2rem;
    border-radius: 4px;
    display: flex;
    align-items: center;
    gap: 1.5rem;
    min-width: 300px;
  }
  .icon {
    font-size: 1.5rem;
    opacity: 0.8;
  }
  .stat-info {
    display: flex;
    flex-direction: column;
  }
  .label {
    font-size: 0.65rem;
    letter-spacing: 1px;
    color: var(--text-secondary);
    text-transform: uppercase;
    margin-bottom: 0.2rem;
  }
  .value {
    font-family: var(--font-serif);
    font-size: 1.25rem;
    color: var(--accent-gold);
  }

  /* New Sections */
  .section-header {
    margin-bottom: 4rem;
  }
  .section-header.center {
    text-align: center;
  }
  .section-header h2 {
    font-size: 2.5rem;
    margin-bottom: 1rem;
    line-height: 1.2;
  }
  .section-header p {
    color: var(--text-secondary);
    max-width: 600px;
    line-height: 1.6;
    margin: 0 auto;
  }

  /* Services */
  .services-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 2rem;
  }
  .service-card {
    background-color: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 4px;
    overflow: hidden;
    transition: transform 0.3s ease, border-color 0.3s ease;
  }
  .service-card:hover {
    transform: translateY(-5px);
    border-color: var(--accent-gold);
  }
  .service-img {
    height: 180px;
    background-size: cover;
    background-position: center;
    border-bottom: 1px solid var(--card-border);
  }
  .service-info {
    padding: 2rem;
  }
  .service-info h3 {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
  }
  .service-info p {
    color: var(--text-secondary);
    line-height: 1.6;
  }

  /* Featured Listings */
  .listings-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
    gap: 2rem;
  }
  .listing-card {
    background-color: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 4px;
    overflow: hidden;
  }
  .listing-img {
    height: 250px;
    background-size: cover;
    background-position: center;
    transition: transform 0.5s ease;
  }
  .listing-card:hover .listing-img {
    transform: scale(1.05);
  }
  .listing-info {
    padding: 2rem;
    background-color: var(--card-bg);
    position: relative;
    z-index: 1;
  }
  .listing-info h3 {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
  }
  .listing-info p {
    color: var(--text-secondary);
  }

  /* Cities We Serve */
  .cities-section {
    padding-top: 4rem;
    padding-bottom: 4rem;
  }
  .cities-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1.5rem;
  }
  .city-card {
    position: relative;
    border-radius: 4px;
    overflow: hidden;
    height: 150px;
    cursor: pointer;
  }
  .city-img {
    position: absolute;
    top: 0; left: 0; width: 100%; height: 100%;
    background-size: cover;
    background-position: center;
    transition: transform 0.5s ease;
  }
  .city-card:hover .city-img {
    transform: scale(1.1);
  }
  .city-name {
    position: absolute;
    bottom: 0; left: 0; width: 100%;
    padding: 1rem;
    background: linear-gradient(transparent, rgba(0,0,0,0.9));
    color: #fff;
    font-weight: 600;
    font-size: 1.1rem;
    text-shadow: 0 2px 4px rgba(0,0,0,0.5);
  }

  /* CTA */
  .cta-section {
    padding-bottom: 8rem;
    text-align: center;
  }
  .cta-content {
    max-width: 700px;
    margin: 0 auto;
  }
  .cta-content h2 {
    font-size: 2.5rem;
    font-style: italic;
    margin-bottom: 1.5rem;
  }
  .cta-content p {
    color: var(--text-secondary);
    line-height: 1.6;
    margin-bottom: 3rem;
  }
  .cta-buttons {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2rem;
  }
  .gold-link {
    letter-spacing: 1px;
    font-weight: 600;
  }

  @media (max-width: 768px) {
    section {
      padding: 4rem 1.5rem !important;
    }
  }

  @media (max-width: 1024px) {
    .hero-section {
      flex-direction: column;
      align-items: flex-start;
      gap: 4rem;
    }
    .hero-content h1 {
      font-size: 2.8rem;
    }
    .floating-stats {
      position: static;
      flex-direction: row;
      flex-wrap: wrap;
    }



    .cta-buttons {
      flex-direction: column;
    }
  }
</style>
