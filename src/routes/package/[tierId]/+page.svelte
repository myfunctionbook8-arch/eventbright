<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { databases } from '$lib/appwrite';
  import { ID } from 'appwrite';
  import { toast } from '$lib/stores/toast';

  const DATABASE_ID = '6a28694e0011040384f9';

  let tierId = $derived($page.params.tierId || '');

  // Inquiry form
  let showInquiryForm = $state(false);
  let isSubmitting = $state(false);
  let inquiryData = $state({
    name: '',
    phone: '',
    email: '',
    message: ''
  });

  // Lightbox
  let selectedImage = $state<string | null>(null);

  function openLightbox(imgSrc: string) {
    selectedImage = imgSrc;
  }

  function closeLightbox() {
    selectedImage = null;
  }

  onMount(() => {
    window.scrollTo(0, 0);
  });

  function openInquiryForm() {
    showInquiryForm = true;
    setTimeout(() => {
      document.getElementById('inquiry-form')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  async function submitInquiry() {
    isSubmitting = true;
    try {
      await databases.createDocument(DATABASE_ID, 'PackageInquiries', ID.unique(), {
        name: inquiryData.name,
        phone: inquiryData.phone,
        email: inquiryData.email,
        vendorId: 'PACKAGE_INQUIRY',
        vendorName: 'Custom Package Image Placeholder',
        tierId: tierId,
        message: inquiryData.message
      });
      toast.show('Inquiry submitted successfully. We will contact you soon!', 'success');
      showInquiryForm = false;
      inquiryData = { name: '', phone: '', email: '', message: '' };
    } catch(e) {
      console.error(e);
      toast.show('Failed to submit inquiry.', 'error');
    }
    isSubmitting = false;
  }
</script>

<div class="package-page">
  <div class="header-section">
    <span class="eyebrow">INSTANT PACKAGES</span>
    <h1>{tierId.toUpperCase()} TIER OPTIONS</h1>
  </div>

  <div class="package-cards-grid">
    {#each Array(10).fill(0).map((_, i) => i + 1) as index}
      <div class="package-card">
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div class="card-image-wrapper" onclick={() => openLightbox(`/${tierId}-${index}.jpg`)} style="cursor: zoom-in;" title="Click to view full size">
          <img src="/{tierId}-{index}.jpg" alt="{tierId} Package {index}" class="package-flyer" onerror={(e) => { (e.currentTarget as HTMLImageElement).src='https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80'; }} />
        </div>
        <div class="card-actions">
          <button class="btn-primary full-width" onclick={openInquiryForm}>CONSULT NOW</button>
        </div>
      </div>
    {/each}
  </div>

  {#if showInquiryForm}
    <div class="inquiry-section" id="inquiry-form">
      <div class="inquiry-card">
        <h3>Consult for {tierId.toUpperCase()} Package</h3>
        <p>Provide your details and we will connect with you to finalize your custom package request.</p>
        
        <form onsubmit={(e) => { e.preventDefault(); submitInquiry(); }}>
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" bind:value={inquiryData.name} required />
          </div>
          <div class="form-group">
            <label>Phone Number</label>
            <input type="tel" bind:value={inquiryData.phone} required />
          </div>
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" bind:value={inquiryData.email} required />
          </div>
          <div class="form-group">
            <label>Message (Optional)</label>
            <textarea bind:value={inquiryData.message} rows="3" placeholder="Any specific requirements..."></textarea>
          </div>
          <button type="submit" class="btn-primary full-width" disabled={isSubmitting}>
            {isSubmitting ? 'SUBMITTING...' : 'SUBMIT INQUIRY'}
          </button>
        </form>
      </div>
    </div>
  {/if}

  {#if selectedImage}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="lightbox-overlay" onclick={closeLightbox}>
      <button class="lightbox-close" onclick={closeLightbox}>&times;</button>
      <img src={selectedImage} alt="Full Package View" class="lightbox-img" onclick={(e) => e.stopPropagation()} />
    </div>
  {/if}
</div>

<style>
  .package-page {
    padding: 8rem 4rem 4rem;
    max-width: 1200px;
    margin: 0 auto;
    font-family: var(--font-sans);
  }
  
  .header-section {
    text-align: center;
    margin-bottom: 4rem;
  }
  .eyebrow {
    font-size: 0.8rem;
    letter-spacing: 3px;
    color: var(--accent-gold);
    text-transform: uppercase;
    display: block;
    margin-bottom: 1rem;
  }
  h1 {
    font-size: 3rem;
    font-family: var(--font-serif);
    margin-bottom: 1rem;
  }

  .package-cards-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2.5rem;
    margin-bottom: 4rem;
  }
  
  .package-card {
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 16px;
    overflow: hidden;
    width: 100%;
    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .package-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 4px;
    background: var(--accent-gradient);
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .package-card:hover {
    transform: translateY(-10px);
    box-shadow: 0 20px 40px rgba(212, 175, 55, 0.15);
    border-color: rgba(212, 175, 55, 0.3);
  }
  .package-card:hover::before {
    opacity: 1;
  }
  
  .card-image-wrapper {
    width: 100%;
    background: #fff;
  }
  
  .package-flyer {
    width: 100%;
    height: auto;
    display: block;
    object-fit: contain;
    image-rendering: high-quality;
    image-rendering: -webkit-optimize-contrast;
  }
  
  .card-actions {
    padding: 1.5rem;
    background: transparent;
    margin-top: auto;
  }

  
  .btn-primary {
    background: var(--accent-gradient);
    color: #fff;
    padding: 1rem 3rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
    letter-spacing: 2px;
    font-size: 1.1rem;
    text-transform: uppercase;
    transition: all 0.3s ease;
    box-shadow: 0 5px 15px var(--accent-glow);
  }
  .btn-primary:hover {
    transform: translateY(-2px);
  }
  .full-width {
    width: 100%;
  }

  /* Inquiry Form */
  .inquiry-section {
    padding-top: 4rem;
    border-top: 1px solid var(--card-border);
  }
  .inquiry-card {
    background: var(--bg-color);
    border: 1px solid var(--accent-gold);
    padding: 3rem;
    border-radius: 8px;
    max-width: 600px;
    margin: 0 auto;
    text-align: center;
  }
  .inquiry-card h3 {
    font-size: 1.8rem;
    margin-bottom: 0.5rem;
  }
  .inquiry-card p {
    color: var(--text-secondary);
    margin-bottom: 2rem;
  }
  .form-group {
    margin-bottom: 1.5rem;
    text-align: left;
  }
  .form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--text-secondary);
  }
  .form-group input, .form-group textarea {
    width: 100%;
    padding: 1rem;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: 4px;
    color: var(--text-primary);
    font-family: var(--font-sans);
  }
  .form-group input:focus, .form-group textarea:focus {
    outline: none;
    border-color: var(--accent-gold);
  }

  /* Lightbox Styles */
  .lightbox-overlay {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.95);
    z-index: 9999;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 2rem;
    backdrop-filter: blur(5px);
  }
  .lightbox-img {
    max-width: 100%;
    max-height: 90vh;
    object-fit: contain;
    border-radius: 4px;
    box-shadow: 0 0 50px rgba(212, 175, 55, 0.2);
  }
  .lightbox-close {
    position: absolute;
    top: 2rem;
    right: 2rem;
    background: transparent;
    color: white;
    border: none;
    font-size: 4rem;
    cursor: pointer;
    line-height: 0.5;
    transition: color 0.3s ease;
  }
  .lightbox-close:hover {
    color: var(--accent-gold);
  }

  @media (max-width: 1024px) {
    .package-cards-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 768px) {
    .package-page { padding: 6rem 1.5rem 3rem; }
    .package-cards-grid { grid-template-columns: 1fr; }
  }
</style>
