<script lang="ts">
  import { onMount } from 'svelte';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
  import { toast } from '$lib/stores/toast';
  import { databases } from '$lib/appwrite';
  import { ID } from 'appwrite';

  let isSubmitting = $state(false);
  let formName = $state('');
  let formEmail = $state('');
  let formPhone = $state('');
  let formLocation = $state('');
  let formDate = $state('');

  async function submitIntimateConsultation() {
    if (!formName || !formEmail) {
      toast.show('Please fill required fields.', 'error');
      return;
    }
    isSubmitting = true;
    try {
      await databases.createDocument('6a28694e0011040384f9', 'Contacts', ID.unique(), {
        name: formName,
        email: formEmail,
        phone: formPhone,
        message: `Intimate Wedding Consultation\nLocation: ${formLocation}\nTarget Date: ${formDate}`
      });
      toast.show('Consultation request submitted!', 'success');
      formName = ''; formEmail = ''; formPhone = ''; formLocation = ''; formDate = '';
    } catch (e) {
      console.error(e);
      toast.show('Failed to submit request.', 'error');
    }
    isSubmitting = false;
  }

  onMount(() => {
    if (typeof window !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      
      gsap.from('.intimate-hero-content > *', {
        y: 30,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.intimate-hero',
          start: 'top 80%'
        }
      });
      
      gsap.from('.intimate-detail-card', {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.3,
        scrollTrigger: {
          trigger: '.intimate-details',
          start: 'top 80%'
        }
      });
    }
  });
</script>

<div class="intimate-section" id="intimate">
  <div class="intimate-hero">
    <div class="intimate-hero-overlay"></div>
    <div class="intimate-hero-content">
      <span class="eyebrow">EXCLUSIVE TO EVENTBRIGHT</span>
      <h2>Intimate<br/>Weddings.</h2>
      <p>A curated, deeply personal celebration designed for your closest inner circle. Fully managed. Impeccably executed.</p>
      <button class="btn-primary" onclick={() => document.getElementById('intimate-form')?.scrollIntoView({behavior: 'smooth'})}>REQUEST CONSULTATION</button>
    </div>
  </div>

  <div class="intimate-details">
    <div class="intimate-detail-card">
      <h3>Why Intimate?</h3>
      <p>Step away from the overwhelming scale of traditional weddings. Our Intimate Wedding package offers a bespoke experience that prioritizes quality over quantity, allowing you to invest in finer details, premium culinary experiences, and genuine moments with those who matter most.</p>
    </div>
    <div class="intimate-detail-card">
      <h3>The EventBright Promise</h3>
      <p>As our most exclusive offering, this package is 100% managed by our elite in-house team. From private venue scouting to Michelin-level catering and bespoke floral artistry, we serve as your sole vendor—ensuring absolute privacy, a unified aesthetic, and flawless coordination.</p>
    </div>
  </div>
</div>

  <div class="intimate-form-container" id="intimate-form">
    <div class="intimate-form-content">
      <h2>Intimate Wedding Consultation</h2>
      <p style="color: var(--text-secondary); margin-bottom: 2rem;">Let our elite in-house team craft your bespoke celebration.</p>
      
      <div class="form-grid">
        <div class="form-group">
          <label>Full Name *</label>
          <input type="text" bind:value={formName} placeholder="Jane Doe" />
        </div>
        <div class="form-group">
          <label>Email Address *</label>
          <input type="email" bind:value={formEmail} placeholder="jane@example.com" />
        </div>
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label>Phone Number</label>
          <input type="text" bind:value={formPhone} placeholder="+1 ..." />
        </div>
        <div class="form-group">
          <label>Target Location/City</label>
          <input type="text" bind:value={formLocation} placeholder="e.g. Udaipur, Lake Como" />
        </div>
      </div>
      <div class="form-group">
        <label>Approximate Wedding Date</label>
        <input type="text" bind:value={formDate} placeholder="e.g. Winter 2026" />
      </div>
      
      <button class="btn-primary" style="width: 100%; margin-top: 1rem;" onclick={submitIntimateConsultation} disabled={isSubmitting}>
        {isSubmitting ? 'SUBMITTING...' : 'REQUEST CONSULTATION'}
      </button>
    </div>
  </div>

<style>
  .intimate-section {
    background-color: transparent;
    padding: 0;
    margin: 4rem auto;
  }
  .intimate-hero {
    position: relative;
    height: 70vh;
    display: flex;
    align-items: center;
    padding: 0 5%;
    background-image: url('https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=2069&auto=format&fit=crop');
    background-size: cover;
    background-position: center;
    border-radius: 8px;
    margin: 0 5%;
    overflow: hidden;
  }
  .intimate-hero-overlay {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 100%);
    z-index: 1;
  }
  .intimate-hero-content {
    position: relative;
    z-index: 2;
    max-width: 600px;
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
  .intimate-hero-content h2 {
    font-size: clamp(3rem, 5vw, 4.5rem);
    color: #fff;
    margin-bottom: 1.5rem;
    line-height: 1;
    font-style: italic;
    font-family: var(--font-serif);
  }
  .intimate-hero-content p {
    font-size: 1.15rem;
    color: rgba(255,255,255,0.85);
    margin-bottom: 2.5rem;
    line-height: 1.6;
  }
  .btn-primary {
    background: var(--accent-gold);
    color: #000;
    padding: 1rem 2rem;
    font-weight: bold;
    letter-spacing: 2px;
    text-transform: uppercase;
    transition: all 0.3s ease;
    border: none;
    cursor: pointer;
  }
  .btn-primary:hover {
    background: #fff;
    transform: translateY(-2px);
  }

  .intimate-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
    padding: 4rem 5% 0;
    max-width: 1400px;
    margin: 0 auto;
  }
  .intimate-detail-card {
    background: var(--card-bg);
    padding: 3rem;
    border: 1px solid var(--card-border);
    border-radius: 4px;
  }
  .intimate-detail-card h3 {
    font-size: 2.2rem;
    margin-bottom: 1.5rem;
    color: var(--accent-gold);
    font-style: italic;
  }
  .intimate-detail-card p {
    color: var(--text-secondary);
    font-size: 1.1rem;
    line-height: 1.8;
  }

  @media (max-width: 1024px) {
    .intimate-details {
      grid-template-columns: 1fr;
      gap: 2rem;
    }
  }
  @media (max-width: 768px) {
    .intimate-hero {
      margin: 0;
      border-radius: 0;
      height: 60vh;
    }
    .intimate-hero-content {
      padding-left: 0;
    }
    .intimate-detail-card {
      padding: 2rem;
    }
  }

  /* Permanent Form */
  .intimate-form-container {
    max-width: 1400px;
    margin: 4rem auto 0;
    padding: 0 5%;
  }
  .intimate-form-content {
    background: var(--card-bg);
    border: 1px solid var(--accent-gold);
    padding: 4rem;
    border-radius: 4px;
    max-width: 800px;
    margin: 0 auto;
  }
  .intimate-form-content h2 {
    font-size: 2.2rem;
    margin-bottom: 0.5rem;
    font-style: italic;
  }
  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
  }
  .form-group { margin-bottom: 1.5rem; }
  .form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-size: 0.85rem;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: var(--text-secondary);
  }
  .form-group input {
    width: 100%;
    padding: 1rem;
    background: rgba(255,255,255,0.02);
    border: 1px solid var(--card-border);
    border-radius: 4px;
    color: var(--text-primary);
    font-family: var(--font-sans);
  }
  .form-group input:focus {
    outline: none;
    border-color: var(--accent-gold);
  }

  @media (max-width: 768px) {
    .form-grid {
      grid-template-columns: 1fr;
      gap: 0;
    }
    .intimate-form-content {
      padding: 2rem;
    }
  }
</style>
