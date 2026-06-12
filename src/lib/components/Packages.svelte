<script lang="ts">
  import { onMount } from 'svelte';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
  import HoneymoonPromo from './HoneymoonPromo.svelte';
  import { fade, fly } from 'svelte/transition';

  import { databases } from '$lib/appwrite';
  import { Query, ID } from 'appwrite';
  import { toast } from '$lib/stores/toast';

  let packages = $state<any[]>([]);
  let isLoading = $state(true);

  // Modal State
  let showModal = $state(false);
  let selectedPackage = $state<any>(null);

  onMount(async () => {
    try {
      const res = await databases.listDocuments('6a28694e0011040384f9', 'Packages', [Query.limit(100)]);
      // Filter active and non-honeymoon packages
      packages = res.documents.filter(doc => {
         if (doc.tierId === 'honeymoon') return false;
         let v: any = {};
         try { v = JSON.parse(doc.vendors || '{}'); } catch(e) {}
         return v.status !== 'Inactive';
      }).sort((a,b) => {
          return (a.price || '').localeCompare(b.price || '');
      });
    } catch (e) {
      console.error('Failed to load packages', e);
    } finally {
      isLoading = false;
    }

    if (typeof window !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      setTimeout(initScrollTriggers, 500);
    }
  });

  function initScrollTriggers() {
    const rows = document.querySelectorAll('.package-row');
    rows.forEach((row) => {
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

  function getVendors(pkg: any) {
    try { return JSON.parse(pkg.vendors || '{}'); } catch(e) { return {}; }
  }

  function viewPackages(pkg: any) {
    selectedPackage = pkg;
    showModal = true;
  }

  function getShortDescription(desc: string) {
    if (!desc) return 'Curated simplicity for intimate gatherings where every detail is meticulously refined.';
    // Strip HTML/newlines for the short excerpt and truncate
    const clean = desc.replace(/[\r\n]+/g, ' ').trim();
    if (clean.length <= 180) return clean;
    return clean.substring(0, 180) + '...';
  }

  // Consultation Modal State
  let showConsultationModal = $state(false);
  let consultName = $state('');
  let consultPhone = $state('');
  let consultEmail = $state('');
  let consultDate = $state('');
  let consultNotes = $state('');
  let isSubmittingConsult = $state(false);

  function openConsultation(pkg: any) {
    selectedPackage = pkg;
    showConsultationModal = true;
  }

  async function submitConsultation(e: Event) {
    e.preventDefault();
    if (!consultName || !consultPhone || !consultEmail) {
      toast.show('Please fill in all required fields.', 'error');
      return;
    }

    isSubmittingConsult = true;
    try {
      const requirements = `━━━━━━━━━━━━━━━━━━━━━
📦 PACKAGE CONSULTATION
━━━━━━━━━━━━━━━━━━━━━
• Package: ${selectedPackage.title}
• Price Range: ₹${selectedPackage.price}
• Preferred Event Date: ${consultDate || 'Not specified'}

━━━━━━━━━━━━━━━━━━━━━
✍️ CLIENT NOTE
━━━━━━━━━━━━━━━━━━━━━
${consultNotes || 'No specific notes added.'}`;

      await databases.createDocument('6a28694e0011040384f9', 'Consultations', ID.unique(), {
        name: consultName,
        phone: consultPhone,
        email: consultEmail,
        requirements: requirements,
        budgetTier: selectedPackage.tierId || 'custom'
      });

      toast.show('Consultation booked successfully!', 'success');
      showConsultationModal = false;
      // Clear form
      consultName = '';
      consultPhone = '';
      consultEmail = '';
      consultDate = '';
      consultNotes = '';
    } catch (err) {
      console.error(err);
      toast.show('Failed to book consultation. Please try again.', 'error');
    } finally {
      isSubmittingConsult = false;
    }
  }
</script>

<div class="page-container">
  <section class="packages-hero">
    <span class="eyebrow">THE ART OF CELEBRATION</span>
    <h1>Bespoke Wedding Architectures<br/>For The Discerning.</h1>
    <div class="accent-line"></div>
  </section>

  <section class="packages-list">
    {#if isLoading}
      <div style="text-align: center; color: var(--text-secondary); padding: 4rem 0;">Loading exclusive packages...</div>
    {:else if packages.length === 0}
      <div style="text-align: center; color: var(--text-secondary); padding: 4rem 0;">No active packages available.</div>
    {:else}
      {#each packages as pkg, i}
        {@const v = getVendors(pkg)}
        <div class="package-row {i % 2 !== 0 ? 'reverse' : ''}">
          <div class="package-img-container">
            <div class="package-img" style="background-image: url('{v.image || 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=2098&auto=format&fit=crop'}')"></div>
          </div>
          <div class="package-details {i % 2 !== 0 ? 'right-align' : ''}">
            <span class="eyebrow small">TIER {String(i + 1).padStart(2, '0')}</span>
            <h2>{pkg.title}</h2>
            <p class="desc">{getShortDescription(v.description)}</p>
            <div class="price">₹ {pkg.price}</div>
            
            <div style="display: flex; gap: 1rem; margin-top: 2rem; margin-bottom: 2.5rem; justify-content: {i % 2 !== 0 ? 'flex-end' : 'flex-start'};">
              <button class="btn-outline" onclick={() => viewPackages(pkg)}>VIEW PACKAGES</button>
              <button class="btn-primary" onclick={() => openConsultation(pkg)}>BOOK CONSULTATION</button>
            </div>
          </div>
        </div>
      {/each}
    {/if}
  </section>

  <HoneymoonPromo />
</div>

<!-- Modal for viewing package details categorized by budget range -->
{#if showModal && selectedPackage}
  {@const v = getVendors(selectedPackage)}
  <div class="modal-overlay" onclick={() => (showModal = false)} transition:fade={{ duration: 200 }}>
    <div class="modal-card" onclick={(e) => e.stopPropagation()} in:fly={{ y: 50, duration: 300 }}>
      <button class="close-modal" onclick={() => (showModal = false)}>&times;</button>
      
      <div class="modal-header" style="text-align: center; margin-bottom: 2rem; border-bottom: 1px solid var(--card-border); padding-bottom: 1.5rem;">
        <span class="eyebrow small">PACKAGE DETAILS</span>
        <h2>{selectedPackage.title}</h2>
        <div class="price-tag" style="margin-top: 0.5rem; display: inline-block;">₹ {selectedPackage.price}</div>
      </div>

      <div class="modal-body" style="white-space: pre-wrap; line-height: 1.8; color: var(--text-secondary); margin-bottom: 3rem; font-size: 1.05rem; text-align: left; max-height: 50vh; overflow-y: auto; padding-right: 0.5rem;">
        {v.description || 'No package details provided.'}
      </div>

      <div class="modal-footer">
        <button class="btn-primary full-width" onclick={() => { showModal = false; showConsultationModal = true; }}>
          INQUIRE ABOUT THIS PACKAGE
        </button>
      </div>
    </div>
  </div>
{/if}

{#if showConsultationModal && selectedPackage}
  <div class="modal-overlay" data-lenis-prevent onclick={() => (showConsultationModal = false)} transition:fade={{ duration: 200 }}>
    <div class="modal-card" onclick={(e) => e.stopPropagation()} in:fly={{ y: 50, duration: 300 }}>
      <button class="close-modal" onclick={() => (showConsultationModal = false)} style="color: #000;">&times;</button>
      
      <div class="modal-header" style="text-align: center; margin-bottom: 2rem; border-bottom: 1px solid var(--card-border); padding-bottom: 1.5rem;">
        <span class="eyebrow small">BOOK A CONSULTATION</span>
        <h2 style="font-family: var(--font-serif); font-size: 2rem; color: #000; margin: 0.5rem 0;">{selectedPackage.title}</h2>
        <p style="color: var(--text-secondary); font-size: 0.9rem;">Submit your details to plan your luxury event with our AI wedding architects.</p>
      </div>

      <form onsubmit={submitConsultation}>
        <div class="form-group" style="margin-bottom: 1.25rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-size: 0.75rem; text-transform: uppercase; color: var(--text-secondary); letter-spacing: 1px;">Full Name *</label>
          <input type="text" bind:value={consultName} placeholder="Enter your full name" required style="width: 100%; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; font-family: var(--font-sans); color: #000; background: #fff;" />
        </div>

        <div class="form-group" style="margin-bottom: 1.25rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-size: 0.75rem; text-transform: uppercase; color: var(--text-secondary); letter-spacing: 1px;">Phone Number *</label>
          <input type="tel" bind:value={consultPhone} placeholder="Enter your phone number" required style="width: 100%; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; font-family: var(--font-sans); color: #000; background: #fff;" />
        </div>

        <div class="form-group" style="margin-bottom: 1.25rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-size: 0.75rem; text-transform: uppercase; color: var(--text-secondary); letter-spacing: 1px;">Email Address *</label>
          <input type="email" bind:value={consultEmail} placeholder="Enter your email" required style="width: 100%; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; font-family: var(--font-sans); color: #000; background: #fff;" />
        </div>

        <div class="form-group" style="margin-bottom: 1.25rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-size: 0.75rem; text-transform: uppercase; color: var(--text-secondary); letter-spacing: 1px;">Event Date (Optional)</label>
          <input type="date" bind:value={consultDate} style="width: 100%; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; font-family: var(--font-sans); color: #000; background: #fff; color-scheme: light;" />
        </div>

        <div class="form-group" style="margin-bottom: 2rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-size: 0.75rem; text-transform: uppercase; color: var(--text-secondary); letter-spacing: 1px;">Notes / Custom Requests (Optional)</label>
          <textarea bind:value={consultNotes} placeholder="Describe any custom requirements..." rows="3" style="width: 100%; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; font-family: var(--font-sans); resize: vertical; color: #000; background: #fff;"></textarea>
        </div>

        <div class="modal-footer" style="border-top: 1px solid var(--card-border); padding-top: 1.5rem; display: flex; gap: 1rem; justify-content: flex-end;">
          <button type="button" class="btn-cancel" onclick={() => (showConsultationModal = false)} style="padding: 0.8rem 1.5rem; background: transparent; border: 1px solid var(--card-border); border-radius: 4px; cursor: pointer; color: #000;">Cancel</button>
          <button type="submit" class="btn-primary" disabled={isSubmittingConsult} style="padding: 0.8rem 1.5rem; border-radius: 4px;">
            {isSubmittingConsult ? 'Booking...' : 'Book Consultation'}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}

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
    flex-direction: row-reverse;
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
  
  .btn-outline {
    padding: 1rem 2rem;
    letter-spacing: 1px;
    font-size: 0.8rem;
    background: transparent;
    border: 1px solid var(--text-primary);
    color: var(--text-primary);
    cursor: pointer;
    transition: all 0.3s ease;
    border-radius: 4px;
  }
  .btn-outline:hover {
    border-color: var(--accent-gold);
    color: var(--accent-gold);
  }
  .btn-primary {
    padding: 1rem 2rem;
    letter-spacing: 1px;
    font-size: 0.8rem;
    background: var(--accent-gradient);
    color: #fff;
    border: none;
    cursor: pointer;
    border-radius: 4px;
    font-weight: bold;
    box-shadow: 0 4px 15px var(--accent-glow);
    transition: all 0.3s ease;
  }
  .btn-primary:hover {
    background: var(--accent-gold-hover);
    transform: translateY(-2px);
  }
  .full-width {
    width: 100%;
    padding: 1.2rem;
    font-size: 0.9rem;
    letter-spacing: 1.5px;
  }

  /* Modal Styles */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(8px);
    display: block;
    z-index: 1000;
    padding: 2rem 1rem;
    overflow-y: auto;
  }
  .modal-card {
    background: #ffffff;
    border: 1px solid var(--accent-gold);
    border-radius: 12px;
    padding: 3rem;
    width: 100%;
    max-width: 700px;
    margin: 2rem auto;
    position: relative;
    box-shadow: 0 20px 50px rgba(0,0,0,0.3);
  }
  .close-modal {
    position: absolute;
    top: 1.5rem;
    right: 1.5rem;
    background: transparent;
    border: none;
    font-size: 2rem;
    color: var(--text-secondary);
    cursor: pointer;
    line-height: 1;
    padding: 0;
  }
  .modal-header {
    text-align: center;
    margin-bottom: 3rem;
  }
  .modal-header h2 {
    font-family: var(--font-serif);
    font-size: 2.5rem;
    color: #000;
    margin: 0.5rem 0;
  }
  .price-tag {
    display: inline-block;
    background: rgba(212, 175, 55, 0.1);
    color: var(--accent-gold);
    padding: 0.5rem 1.5rem;
    border-radius: 20px;
    font-weight: bold;
    font-family: var(--font-sans);
    margin-bottom: 1rem;
  }
  .modal-desc {
    color: var(--text-secondary);
    font-size: 1rem;
    max-width: 500px;
    margin: 0 auto;
    line-height: 1.6;
  }

  .services-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
    margin-bottom: 3rem;
  }
  .service-item {
    display: flex;
    gap: 1.5rem;
    padding: 1.5rem;
    background: var(--bg-color);
    border: 1px solid var(--card-border);
    border-radius: 8px;
    transition: transform 0.3s ease;
  }
  .service-item:hover {
    border-color: rgba(212, 175, 55, 0.3);
    background: rgba(212, 175, 55, 0.02);
  }
  .service-icon {
    font-size: 2rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 60px;
    height: 60px;
    background: #fff;
    border-radius: 50%;
    box-shadow: 0 4px 10px rgba(0,0,0,0.05);
  }
  .service-info h3 {
    font-family: var(--font-serif);
    color: var(--accent-gold);
    margin: 0 0 0.5rem 0;
    font-size: 1.2rem;
  }
  .service-info p {
    color: var(--text-secondary);
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.5;
  }

  .modal-footer {
    border-top: 1px solid var(--card-border);
    padding-top: 2rem;
  }

  @media (max-width: 1024px) {
    .packages-hero h1 { font-size: 2.8rem; }
    .package-row { flex-direction: column !important; gap: 3rem; }
    .package-img-container { width: 100%; height: 350px; }
    .package-details.right-align { text-align: left; align-items: flex-start; }
  }
  @media (max-width: 600px) {
    .modal-card { padding: 2rem; }
    .service-item { flex-direction: column; gap: 1rem; text-align: center; }
    .service-icon { margin: 0 auto; }
  }
</style>
