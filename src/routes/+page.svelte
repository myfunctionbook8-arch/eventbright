<script lang="ts">
  import { onMount } from 'svelte';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
  import AiPlanner from '$lib/components/AiPlanner.svelte';
  import Packages from '$lib/components/Packages.svelte';
  import Carbo from '$lib/components/Carbo.svelte';
  import Franchise from '$lib/components/Franchise.svelte';
  import InteractiveGrid from '$lib/components/InteractiveGrid.svelte';

  let heroBg: HTMLElement;
  let heroContent: HTMLElement;
  let statNumbers: HTMLElement[] = [];
  let testimonialCard: HTMLElement;
  let formContainer: HTMLElement;

  onMount(() => {
    if (typeof window !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);

      // Hero Parallax
      gsap.to(heroBg, {
        yPercent: 30,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      // Hero Content Reveal
      const tl = gsap.timeline();
      tl.fromTo(heroContent.children, 
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: 'power3.out', delay: 0.2 }
      );

      // 3D Hover Tilt Effect
      if (heroBg.parentElement) {
        heroBg.parentElement.addEventListener('mousemove', (e) => {
          const rect = heroBg.parentElement!.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          
          gsap.to('.hero h1', {
            rotationY: x * 25,
            rotationX: -y * 25,
            ease: 'power2.out',
            transformPerspective: 1000,
            transformOrigin: 'center'
          });
        });

        heroBg.parentElement.addEventListener('mouseleave', () => {
          gsap.to('.hero h1', {
            rotationY: 0,
            rotationX: 0,
            duration: 1,
            ease: 'elastic.out(1, 0.3)'
          });
        });
      }

      // Stats Counters
      statNumbers.forEach((stat) => {
        const targetValue = parseInt(stat.innerText.replace(/\D/g, ''));
        const originalText = stat.innerText;
        const suffix = originalText.replace(/[0-9]/g, '');

        gsap.fromTo(stat, 
          { innerHTML: '0' },
          {
            innerHTML: targetValue,
            duration: 2,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.stats',
              start: 'top 85%',
              toggleActions: 'play reverse play reverse'
            },
            snap: { innerHTML: 1 },
            onUpdate: function() {
              stat.innerHTML = Math.round(this.targets()[0].innerHTML) + suffix;
            }
          }
        );
      });

      // Testimonial Reveal
      gsap.fromTo(testimonialCard,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: {
          trigger: testimonialCard, start: 'top 85%', toggleActions: 'play reverse play reverse'
        }}
      );

      // Contact Form Reveal
      gsap.fromTo(formContainer,
        { x: -50, opacity: 0 },
        { x: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: {
          trigger: '.contact', start: 'top 80%', toggleActions: 'play reverse play reverse'
        }}
      );

      // Global Text Reveal In and Out
      const allText = document.querySelectorAll('h2, h3, p');
      allText.forEach((el) => {
        // Exclude hero text, stats, testimonials, and the dynamic AI Planner content
        if (el.closest('.hero') || el.closest('.stat-item') || el.closest('.testimonial-card') || el.closest('#ai-planner')) return;
        
        gsap.fromTo(el,
          { y: 30, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 1, ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'bottom 5%',
              toggleActions: 'play reverse play reverse'
            }
          }
        );
      });
    }
  });
</script>

<svelte:head>
  <title>Event Bright - Event Ecosystem</title>
</svelte:head>

<InteractiveGrid />

<header class="hero">
  <div class="hero-bg" bind:this={heroBg}></div>
  <div class="hero-content" bind:this={heroContent}>
    <span class="eyebrow">THE FUTURE OF GRANDIOSE</span>
    <h1>
      India's AI-Powered <br/>
      <span class="glow-text">End-to-End Events</span> <br/>
      Ecosystem
    </h1>
    <p>
      Architecting mandate weddings, revolutionary corporate functions, and
      seamless catering solutions through the lens of artificial intelligence.
    </p>
    <div class="hero-buttons">
      <button class="btn-primary" on:click={() => document.getElementById('franchise')?.scrollIntoView({behavior: 'smooth'})}>Explore Services</button>
      <button class="btn-outline" on:click={() => document.getElementById('contact')?.scrollIntoView({behavior: 'smooth'})}>Get in Touch <span class="arrow">→</span></button>
    </div>
  </div>
</header>

<section class="stats">
  <div class="stat-item">
    <h2 bind:this={statNumbers[0]}>20+</h2>
    <p>PREMIUM VENUES</p>
  </div>
  <div class="stat-item">
    <h2 bind:this={statNumbers[1]}>12</h2>
    <p>AI SUITES</p>
  </div>
  <div class="stat-item">
    <h2 bind:this={statNumbers[2]}>8</h2>
    <p>ELITE VENDORS</p>
  </div>
</section>

<div id="ai-planner">
  <AiPlanner />
</div>

<div id="packages">
  <Packages />
</div>

<Carbo />

<div id="franchise">
  <Franchise />
</div>



<section class="testimonials">
  <div class="section-header center">
    <h2>Client Voices</h2>
  </div>
  <div class="testimonials-carousel" bind:this={testimonialCard}>
    <div class="testimonial-card">
      <div class="quote-icon">"</div>
      <p class="quote">"The AI budget builder predicted our wedding expenses within a 2% margin. It completely removed the stress of financial planning."</p>
      <div class="author">
        <div class="avatar">RA</div>
        <div class="author-info">
          <strong>ROHIT AGARWAL</strong>
          <span>Corporate VP</span>
        </div>
      </div>
    </div>
    <div class="testimonial-card">
      <div class="quote-icon">"</div>
      <p class="quote">"Seamless execution. The curated vendor matches brought our gala to life faster than any traditional agency we've ever worked with."</p>
      <div class="author">
        <div class="avatar">SM</div>
        <div class="author-info">
          <strong>SARAH MENON</strong>
          <span>Creative Director</span>
        </div>
      </div>
    </div>
    <div class="testimonial-card">
      <div class="quote-icon">"</div>
      <p class="quote">"A completely elevated experience. We just sat back and watched our dream event materialize without any of the logistical friction."</p>
      <div class="author">
        <div class="avatar">KV</div>
        <div class="author-info">
          <strong>KARAN VARMA</strong>
          <span>Founder, TechCorp</span>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="contact" id="contact">
  <div class="contact-form-container" bind:this={formContainer}>
    <span class="script-text" style="font-size: 3.5rem; margin-bottom: -0.5rem; display: block; text-transform: none; letter-spacing: 0; line-height: 1;">Your event with us</span>
    <h2>Let's Orchestrate Your Vision</h2>
    <p>Our concierge team is available 24/7 for consultation. Reach out for a bespoke experience.</p>
    <form>
      <input type="text" placeholder="Your Name" />
      <input type="email" placeholder="Email Address" />
      <select>
        <option value="" disabled selected>Select Vertical</option>
        <option value="planner">My Function Book</option>
        <option value="curro">Curro Catering</option>
        <option value="franchise">Franchise</option>
      </select>
      <button class="btn-primary full-width" type="button" on:click={() => alert('Your request has been successfully submitted to our concierge team!')}>Send Request</button>
    </form>
  </div>
  <div class="contact-info-card">
    <div class="hub-icon">H</div>
    <h3>Flagship Hub</h3>
    <p>Level 42, The Imperial Center,<br/>Mumbai</p>
    <a href="https://maps.google.com/?q=Mumbai" target="_blank" class="link gold">Get Directions →</a>
  </div>
</section>

<style>
  /* Hero */
  .hero {
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 8rem 2rem 4rem;
    overflow: hidden;
  }
  .hero-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.2) 100%), url('/hero-bg.png');
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    z-index: 0;
  }
  .hero-content {
    position: relative;
    max-width: 1400px;
    width: 100%;
    z-index: 1;
    margin-top: 4rem;
  }
  .eyebrow {
    font-size: 0.75rem;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: var(--accent-gold);
    margin-bottom: 1.5rem;
    display: block;
  }
  .hero h1 {
    font-size: clamp(3.5rem, 6vw, 6rem);
    font-weight: 800;
    color: #ffffff;
    /* 3D Extrusion Effect */
    text-shadow: 
      0 1px 0 #cccccc, 
      0 2px 0 #c9c9c9, 
      0 3px 0 #bbbbbb, 
      0 4px 0 #b9b9b9, 
      0 5px 0 #aaaaaa, 
      0 6px 1px rgba(0,0,0,.1), 
      0 0 5px rgba(0,0,0,.1), 
      0 1px 3px rgba(0,0,0,.3), 
      0 3px 5px rgba(0,0,0,.2), 
      0 5px 10px rgba(0,0,0,.25), 
      0 10px 10px rgba(0,0,0,.2), 
      0 20px 20px rgba(0,0,0,.15);
    margin-bottom: 1.5rem;
    line-height: 1.1;
    will-change: transform;
    display: inline-block;
  }
  .glow-text {
    color: var(--accent-gold);
    font-style: italic;
    animation: subtle-glow 4s ease-in-out infinite alternate;
  }

  @keyframes subtle-glow {
    0% {
      text-shadow: 
        0 1px 0 #a68a2c,
        0 2px 0 #957a25,
        0 3px 0 #856a1f,
        0 4px 0 #735918,
        0 5px 1px rgba(0,0,0,.1),
        0 0 4px rgba(212, 175, 55, 0.3),
        0 5px 10px rgba(0,0,0,.25),
        0 10px 10px rgba(0,0,0,.2);
    }
    100% {
      text-shadow: 
        0 1px 0 #a68a2c,
        0 2px 0 #957a25,
        0 3px 0 #856a1f,
        0 4px 0 #735918,
        0 5px 1px rgba(0,0,0,.1),
        0 0 15px rgba(212, 175, 55, 0.8),
        0 5px 15px rgba(212, 175, 55, 0.4),
        0 10px 10px rgba(0,0,0,.2);
    }
  }
  .hero p {
    font-size: 1.1rem;
    color: #ffffff;
    text-shadow: 0 2px 10px rgba(0,0,0,0.5);
    max-width: 600px;
    margin: 0 auto 2.5rem;
  }
  .hero .btn-outline {
    color: var(--accent-gold);
    border-color: var(--accent-gold);
  }
  .hero .btn-outline:hover {
    background: var(--accent-gradient);
    color: #fff;
    border-color: transparent;
  }
  .hero-buttons {
    display: flex;
    gap: 1.5rem;
    justify-content: center;
  }
  .arrow {
    margin-left: 0.5rem;
  }

  /* Stats */
  .stats {
    display: flex;
    justify-content: center;
    gap: 8rem;
    padding: 4rem 2rem;
    border-bottom: 1px solid var(--card-border);
  }
  .stat-item {
    text-align: center;
  }
  .stat-item h2 {
    font-size: 3rem;
    color: var(--accent-gold);
    margin-bottom: 0.5rem;
  }
  .stat-item p {
    font-size: 0.75rem;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--text-secondary);
  }

  /* Shared Section Styles */
  section {
    padding: 8rem 4rem;
    max-width: 1400px;
    margin: 0 auto;
  }
  .section-header {
    margin-bottom: 4rem;
  }
  .section-header.center {
    text-align: center;
  }
  .section-header h2 {
    font-size: 2.5rem;
    margin-bottom: 1rem;
  }
  .section-header p {
    color: var(--text-secondary);
    max-width: 600px;
  }
  .section-header.center p {
    margin: 0 auto;
  }


  .full-width {
    width: 100%;
    margin-top: 1rem;
  }



  /* Testimonials Carousel */
  .testimonials-carousel {
    display: flex;
    gap: 2rem;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding-bottom: 2rem;
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .testimonials-carousel::-webkit-scrollbar {
    display: none;
  }
  .testimonial-card {
    flex: 0 0 80%;
    max-width: 600px;
    scroll-snap-align: center;
    background-color: var(--card-bg);
    border: 1px solid var(--card-border);
    padding: 4rem 3rem;
    position: relative;
    border-radius: 4px;
    box-shadow: 0 4px 30px rgba(0,0,0,0.03);
  }
  .quote-icon {
    color: var(--accent-gold);
    font-family: var(--font-serif);
    font-size: 5rem;
    line-height: 1;
    position: absolute;
    top: 2rem;
    left: 2rem;
    opacity: 0.2;
  }
  .quote {
    font-size: 1.1rem;
    font-style: italic;
    margin-bottom: 2rem;
    line-height: 1.8;
    position: relative;
    z-index: 1;
  }
  .author {
    display: flex;
    align-items: center;
    gap: 1rem;
    position: relative;
    z-index: 1;
  }
  .avatar {
    width: 45px;
    height: 45px;
    background-color: var(--card-border);
    color: var(--accent-gold);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.9rem;
    font-weight: 600;
  }
  .author-info strong {
    display: block;
    font-size: 0.9rem;
    letter-spacing: 1px;
    margin-bottom: 0.2rem;
  }
  .author-info span {
    color: var(--text-secondary);
    font-size: 0.8rem;
  }

  /* Contact */
  .contact {
    display: flex;
    gap: 4rem;
    align-items: stretch;
  }
  .contact-form-container {
    flex: 1.5;
  }
  .contact-form-container h2 {
    font-size: 2.5rem;
    margin-bottom: 1rem;
  }
  .contact-form-container p {
    color: var(--text-secondary);
    margin-bottom: 3rem;
    max-width: 450px;
  }
  form {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    max-width: 500px;
  }
  input, select {
    background-color: transparent;
    border: none;
    border-bottom: 1px solid var(--card-border);
    padding: 1rem 0;
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: 1rem;
    outline: none;
    transition: border-color 0.3s ease;
  }
  input:focus, select:focus {
    border-color: var(--accent-gold);
  }
  select {
    color: var(--text-primary);
    cursor: pointer;
    appearance: none;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23a3a3a3' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right center;
  }
  select:invalid {
    color: var(--text-secondary);
  }
  select option {
    background-color: var(--card-bg);
    color: var(--text-primary);
  }
  .contact-info-card {
    flex: 1;
    background-color: var(--card-bg);
    border: 1px solid var(--card-border);
    padding: 4rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    border-radius: 4px;
  }
  .hub-icon {
    width: 60px;
    height: 60px;
    border: 1px solid var(--accent-gold);
    color: var(--accent-gold);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--font-serif);
    font-size: 1.8rem;
    border-radius: 4px;
    margin-bottom: 2rem;
  }
  .contact-info-card h3 {
    font-size: 1.8rem;
    margin-bottom: 1rem;
  }
  .contact-info-card p {
    color: var(--text-secondary);
    margin-bottom: 2rem;
    line-height: 1.8;
  }

  @media (max-width: 1024px) {

    .contact {
      flex-direction: column;
    }
    .stats {
      gap: 4rem;
    }

  }

  @media (max-width: 768px) {
    .hero-bg {
      background-image: linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.7) 100%), url('/hero-bg-mobile.jpg');
      background-size: cover;
      background-position: center;
    }
    .hero h1 {
      font-size: 3.5rem;
    }
    .glow-text {
      animation: none !important;
    }
    .hero p {
      font-size: 0.95rem;
    }
    .stats {
      flex-direction: column;
      gap: 2rem;
    }

    section {
      padding: 4rem 1.5rem;
    }
  }
</style>
