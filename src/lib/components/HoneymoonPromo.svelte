<script lang="ts">
  import { onMount } from 'svelte';
  import { databases } from '$lib/appwrite';
  import { Query } from 'appwrite';

  let honeymoonPackages = $state<any[]>([]);

  onMount(async () => {
    try {
      const res = await databases.listDocuments('6a28694e0011040384f9', 'Packages', [
        Query.equal('tierId', 'honeymoon')
      ]);
      honeymoonPackages = res.documents;
    } catch (e) {
      console.error('Failed to load honeymoon packages', e);
    }
  });
</script>

{#if honeymoonPackages.length > 0}
  <section class="honeymoon-promo">
    <div class="promo-content">
      <span class="eyebrow">EXCLUSIVE BENEFIT</span>
      <h2>Complimentary Honeymoon Packages</h2>
      <p class="desc">
        Book your grand celebration with Event Bright and enjoy curated honeymoon experiences to world-class destinations. 
        Because your journey of love deserves an extraordinary beginning.
      </p>

      <div class="destinations-grid">
        {#each honeymoonPackages as pkg}
          {@const vendors = pkg.vendors ? JSON.parse(pkg.vendors) : {}}
          <div class="dest-card">
            <div class="icon">✈️</div>
            <h3>{pkg.title}</h3>
            <p class="location">📍 {vendors.location || 'Exotic Destination'}</p>
            <p class="value">Value up to <span class="gold">{pkg.price}</span></p>
            {#if vendors.details}
              <p class="details">{vendors.details}</p>
            {/if}
          </div>
        {/each}
      </div>

      <button class="btn-primary mt-4" onclick={() => document.getElementById('contact')?.scrollIntoView({behavior: 'smooth'})}>
        CLAIM YOUR OFFER
      </button>
    </div>
  </section>
{/if}

<style>
  .honeymoon-promo {
    background: linear-gradient(135deg, #111827 0%, #1f2937 100%);
    color: #fff;
    padding: 6rem 4rem;
    border-radius: 12px;
    margin: 4rem auto;
    max-width: 1400px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.2);
    position: relative;
    overflow: hidden;
  }
  .honeymoon-promo::before {
    content: '';
    position: absolute;
    top: 0; left: 0; width: 100%; height: 4px;
    background: var(--accent-gradient);
  }
  .promo-content {
    position: relative;
    z-index: 1;
    text-align: center;
  }
  .eyebrow {
    font-size: 0.8rem;
    letter-spacing: 4px;
    color: var(--accent-gold);
    text-transform: uppercase;
    display: block;
    margin-bottom: 1rem;
  }
  h2 {
    font-size: clamp(2rem, 4vw, 3rem);
    font-family: var(--font-serif);
    margin-bottom: 1.5rem;
    color: #fff;
  }
  .desc {
    color: rgba(255,255,255,0.8);
    max-width: 700px;
    margin: 0 auto 3rem;
    font-size: 1.1rem;
    line-height: 1.6;
  }
  .destinations-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 2rem;
    justify-content: center;
    margin-bottom: 3rem;
  }
  .dest-card {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(212,175,55,0.3);
    padding: 2.5rem;
    border-radius: 8px;
    width: 320px;
    text-align: left;
    transition: transform 0.3s ease;
  }
  .dest-card:hover {
    transform: translateY(-5px);
    background: rgba(255,255,255,0.08);
    border-color: var(--accent-gold);
  }
  .icon {
    font-size: 2rem;
    margin-bottom: 1rem;
  }
  .dest-card h3 {
    font-size: 1.3rem;
    font-family: var(--font-serif);
    margin-bottom: 0.5rem;
    color: #fff;
  }
  .location {
    font-size: 0.85rem;
    color: var(--accent-gold);
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 1rem;
  }
  .value {
    font-size: 0.95rem;
    color: rgba(255,255,255,0.7);
    margin-bottom: 1rem;
  }
  .gold {
    color: var(--accent-gold);
    font-weight: bold;
    font-size: 1.1rem;
  }
  .details {
    font-size: 0.85rem;
    color: rgba(255,255,255,0.6);
    line-height: 1.5;
  }
  .mt-4 {
    margin-top: 1rem;
  }
  
  @media (max-width: 768px) {
    .honeymoon-promo { padding: 4rem 2rem; }
    .dest-card { width: 100%; }
  }
</style>
