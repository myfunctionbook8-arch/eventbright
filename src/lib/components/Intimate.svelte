<script lang="ts">
  import { onMount } from 'svelte';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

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
      <button class="btn-primary" on:click={() => document.getElementById('ai-planner')?.scrollIntoView({behavior: 'smooth'})}>START YOUR JOURNEY</button>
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
</style>
