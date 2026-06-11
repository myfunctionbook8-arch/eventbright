<script lang="ts">
  import { page } from '$app/stores';
  import vendorsData from '$lib/vendors.json';

  // Find the vendor by name
  let vendorName = $derived($page.params.name || '');
  let vendor = $derived(vendorsData.find(v => v['Vendor Name'] === vendorName));

  const weddingImages = [
    "https://images.unsplash.com/photo-1519167758481-83f540f28b07?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1520854221256-17451cc331bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1505236858219-8359eb29e325?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80"
  ];

  let randomImage = $derived(weddingImages[Math.abs(vendorName.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % weddingImages.length]);
</script>

<div class="vendor-profile-page">
  {#if vendor}
    <div class="profile-header">
      <div class="profile-image">
        <img src={randomImage} alt={vendor['Vendor Name']} />
      </div>
      <div class="profile-content">
        <h1>{vendor['Vendor Name']}</h1>
        <div class="badge">{vendor.Category}</div>
        <p class="location">📍 {vendor.Location || 'Various Locations'}</p>
        
        <div class="details-section">
          <h2>About</h2>
          <p class="description">{vendor.Description || 'No description available for this vendor.'}</p>
          
          <h2>Contact Information</h2>
          <p><strong>Phone:</strong> {(vendor as any).Phone}</p>
          {#if (vendor as any).Email}<p><strong>Email:</strong> {(vendor as any).Email}</p>{/if}
          {#if (vendor as any).Website}<p><strong>Website:</strong> {(vendor as any).Website}</p>{/if}
          
          <h2>Services Offered</h2>
          <p>{vendor.Services}</p>
        </div>
      </div>
    </div>
  {:else}
    <div class="not-found">
      <h1>Vendor not found</h1>
      <p>The vendor you are looking for does not exist or has been removed.</p>
    </div>
  {/if}
</div>

<style>
  .vendor-profile-page {
    padding: 6rem 4rem;
    max-width: 1200px;
    margin: 0 auto;
    font-family: var(--font-sans, sans-serif);
    color: var(--text-primary, #333);
  }
  .profile-header {
    background: var(--card-bg, #fff);
    border: 1px solid var(--card-border, #eaeaea);
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 10px 40px rgba(0,0,0,0.05);
  }
  .profile-image {
    width: 100%;
    height: 400px;
  }
  .profile-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .profile-content {
    padding: 3rem;
  }
  h1 {
    font-family: var(--font-serif, serif);
    font-size: 3rem;
    margin-bottom: 1rem;
    color: var(--text-primary, #111);
  }
  .badge {
    display: inline-block;
    background: var(--accent-gold, #d4af37);
    color: #000;
    padding: 0.4rem 1rem;
    border-radius: 4px;
    font-size: 0.8rem;
    letter-spacing: 1px;
    text-transform: uppercase;
    font-weight: bold;
    margin-bottom: 1.5rem;
  }
  .location {
    font-size: 1.1rem;
    color: var(--text-secondary, #666);
    margin-bottom: 2rem;
  }
  .details-section h2 {
    font-size: 1.5rem;
    margin-top: 2rem;
    margin-bottom: 1rem;
    color: var(--text-primary, #111);
    border-bottom: 1px solid var(--card-border, #eaeaea);
    padding-bottom: 0.5rem;
  }
  .description {
    line-height: 1.8;
    color: var(--text-secondary, #444);
    font-size: 1.05rem;
    white-space: pre-wrap;
  }
  .not-found {
    text-align: center;
    padding: 6rem 0;
  }

  @media (max-width: 768px) {
    .vendor-profile-page {
      padding: 5rem 1.25rem 3rem;
    }
    .profile-image {
      height: 250px;
    }
    .profile-content {
      padding: 1.75rem 1.25rem;
    }
    h1 {
      font-size: 2rem;
    }
    .location {
      font-size: 0.95rem;
      margin-bottom: 1.5rem;
    }
    .details-section h2 {
      font-size: 1.25rem;
      margin-top: 1.5rem;
    }
  }
</style>
