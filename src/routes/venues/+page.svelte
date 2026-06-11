<script lang="ts">
  import { onMount } from 'svelte';
  import { databases } from '$lib/appwrite';
  import { ID, Query } from 'appwrite';
  import { fade, fly } from 'svelte/transition';
  import { toast } from '$lib/stores/toast';

  const DATABASE_ID = '6a28694e0011040384f9';
  const COLLECTION_ID = 'Venues';

  let venues = $state<any[]>([]);
  let isLoading = $state(true);

  // Filter and Search states
  let searchQuery = $state('');
  let selectedLocation = $state('all');
  let sortBy = $state('popularity'); // popularity, rating, events, discount

  // Inquiry Form & Modal states
  let selectedVenue = $state<any>(null);
  let showInquiryModal = $state(false);
  let customerName = $state('');
  let customerPhone = $state('');
  let customerEmail = $state('');
  let eventDate = $state('');
  let isSubmitting = $state(false);

  let locations = $derived.by(() => {
    const locs = new Set(venues.map(v => v.location));
    return ['all', ...Array.from(locs)];
  });

  let filteredVenues = $derived.by(() => {
    let result = [...venues];

    // Status filter - only active venues
    result = result.filter(v => v.status === 'Active' || !v.status);

    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(v => 
        v.name.toLowerCase().includes(query) || 
        v.location.toLowerCase().includes(query)
      );
    }

    // Location filter
    if (selectedLocation !== 'all') {
      result = result.filter(v => v.location === selectedLocation);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'rating') {
        return parseFloat(b.rating || '0') - parseFloat(a.rating || '0');
      } else if (sortBy === 'events') {
        return parseInt(b.eventsHosted || '0') - parseInt(a.eventsHosted || '0');
      } else if (sortBy === 'discount') {
        const discA = parseInt((a.discount || '0').replace('%', ''));
        const discB = parseInt((b.discount || '0').replace('%', ''));
        return discB - discA;
      } else {
        // Popularity: default (events hosted + rating score combined)
        const scoreA = parseInt(a.eventsHosted || '0') * parseFloat(a.rating || '0');
        const scoreB = parseInt(b.eventsHosted || '0') * parseFloat(b.rating || '0');
        return scoreB - scoreA;
      }
    });

    return result;
  });

  onMount(async () => {
    try {
      const response = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
        Query.limit(100)
      ]);
      venues = response.documents;
    } catch (error) {
      console.error('Error fetching venues:', error);
      toast.show('Failed to load venues.', 'error');
    } finally {
      isLoading = false;
    }
  });

  function openInquiry(venue: any) {
    selectedVenue = venue;
    showInquiryModal = true;
    customerName = '';
    customerPhone = '';
    customerEmail = '';
    eventDate = '';
  }

  async function handleInquiry(e: Event) {
    e.preventDefault();
    if (!customerName || !customerPhone || !customerEmail || !eventDate) {
      toast.show('Please fill out all fields.', 'error');
      return;
    }

    isSubmitting = true;
    try {
      await databases.createDocument(DATABASE_ID, 'VenueInquiries', ID.unique(), {
        name: customerName,
        phone: customerPhone,
        email: customerEmail,
        venueId: selectedVenue.$id,
        venueName: selectedVenue.name,
        eventDate: eventDate
      });

      toast.show('Your consultation request has been submitted successfully!', 'success');
      showInquiryModal = false;
    } catch (error) {
      console.error('Inquiry submit error:', error);
      toast.show('Failed to submit consultation request.', 'error');
    } finally {
      isSubmitting = false;
    }
  }
</script>

<svelte:head>
  <title>Elite Wedding & Event Venues - Event Bright</title>
  <meta name="description" content="Discover India's most luxurious and premium wedding banquets, lawns, and convention centers curated for grand celebrations." />
</svelte:head>

<div class="venues-container">
  <!-- Hero Section -->
  <section class="venues-hero">
    <span class="eyebrow">GRAND VENUES</span>
    <h1>Banquet Halls & Elite Gardens</h1>
    <p class="subtitle">A curated portfolio of premium venues architected for the perfect grand event.</p>
    <div class="accent-line"></div>
  </section>

  <!-- Filter & Search Controls -->
  <section class="controls-panel">
    <div class="search-box">
      <input 
        type="text" 
        placeholder="Search by venue name or city..." 
        bind:value={searchQuery}
      />
      <span class="search-icon">🔍</span>
    </div>

    <div class="filter-groups">
      <div class="select-wrapper">
        <select bind:value={selectedLocation}>
          <option value="all">All Locations</option>
          {#each locations.filter(l => l !== 'all') as loc}
            <option value={loc}>{loc}</option>
          {/each}
        </select>
      </div>

      <div class="select-wrapper">
        <select bind:value={sortBy}>
          <option value="popularity">Sort: Popularity</option>
          <option value="rating">Sort: Highest Rated</option>
          <option value="events">Sort: Events Hosted</option>
          <option value="discount">Sort: Special Offers</option>
        </select>
      </div>
    </div>
  </section>

  <!-- Venue Cards Grid -->
  {#if isLoading}
    <div class="loader-container">
      <div class="loader"></div>
      <p>Unveiling elite properties...</p>
    </div>
  {:else if filteredVenues.length === 0}
    <div class="no-results" in:fade>
      <h3>No elite venues match your criteria.</h3>
      <p>Try refining your search or locations filter.</p>
    </div>
  {:else}
    <div class="venues-grid">
      {#each filteredVenues as venue, index (venue.$id)}
        <div 
          role="button"
          tabindex="0"
          class="venue-card" 
          in:fly={{ y: 50, duration: 600, delay: Math.min(index * 100, 800) }}
          onclick={() => openInquiry(venue)}
          onkeydown={(e) => e.key === 'Enter' && openInquiry(venue)}
          style="text-align: left; display: flex; flex-direction: column;"
        >
          <!-- Discount Badge -->
          {#if venue.discount && parseInt(venue.discount) > 0}
            <span class="discount-badge">{venue.discount} OFF</span>
          {/if}

          <!-- Image Gallery / Cover -->
          <div class="venue-image-wrapper">
            <img 
              src={venue.images ? venue.images.split(',')[0].trim() : 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80'} 
              alt={venue.name} 
              class="venue-image"
              onerror={(e) => { (e.currentTarget as HTMLImageElement).src='https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80'; }}
            />
          </div>

          <!-- Content Details -->
          <div class="venue-info">
            <div class="location-row">
              <span class="pin">📍</span>
              <span class="location-text">{venue.location}</span>
            </div>
            
            <h3 class="venue-title">{venue.name}</h3>

            {#if venue.startingPrice}
               <div style="font-size: 1.1rem; color: var(--accent-gold); font-weight: bold; margin-bottom: 1rem;">
                 <span style="font-size: 0.75rem; color: var(--text-secondary); text-transform: uppercase; font-weight: normal; margin-right: 0.3rem;">Starts at</span>
                 {venue.startingPrice}
               </div>
            {/if}

            <!-- Stats Metadata Row -->
            <div class="stats-row">
              <div class="stat-item">
                <span class="star-rating">★ {venue.rating || '4.5'}</span>
              </div>
              <div class="divider"></div>
              <div class="stat-item">
                <span class="events-count">💼 {venue.eventsHosted || '12'} Events</span>
              </div>
              {#if venue.capacity}
                <div class="divider"></div>
                <div class="stat-item">
                  <span class="capacity-info">👥 {venue.capacity}</span>
                </div>
              {/if}
            </div>

            <!-- Description -->
            <p class="venue-desc">{venue.description ? venue.description.substring(0, 100) + '...' : 'Premium grand wedding and event space equipped with state-of-the-art facilities.'}</p>

            <!-- Action Buttons (Only Consult Now, Full Width) -->
            <div class="card-buttons">
              <button class="btn-primary full-width-btn" onclick={(e) => { e.stopPropagation(); openInquiry(venue); }}>
                CONSULT NOW
              </button>
            </div>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<!-- Beautiful Popup Modal Form -->
{#if showInquiryModal && selectedVenue}
  <div class="modal-overlay" onclick={() => showInquiryModal = false} transition:fade={{ duration: 200 }} role="button" tabindex="0" onkeydown={(e) => e.key === 'Escape' && (showInquiryModal = false)}>
    <div class="modal-card" onclick={(e) => e.stopPropagation()} in:fly={{ y: 50, duration: 300 }} role="dialog" tabindex="-1">
      <div class="modal-header">
        <span class="badge">CONSULTATION FORM</span>
        <h2>{selectedVenue.name}</h2>
        <p class="venue-loc-txt">📍 {selectedVenue.location}</p>
        <button class="close-modal" onclick={() => showInquiryModal = false}>&times;</button>
      </div>

      <form onsubmit={handleInquiry}>
        <div class="form-group">
          <label for="c-name">Full Name *</label>
          <input type="text" id="c-name" bind:value={customerName} placeholder="Enter your full name" required />
        </div>

        <div class="form-group">
          <label for="c-phone">Phone Number *</label>
          <input type="tel" id="c-phone" bind:value={customerPhone} placeholder="e.g. +91 99999 88888" required />
        </div>

        <div class="form-group">
          <label for="c-email">Email Address *</label>
          <input type="email" id="c-email" bind:value={customerEmail} placeholder="yourname@email.com" required />
        </div>

        <div class="form-group">
          <label for="c-date">Desired Event Date *</label>
          <input type="date" id="c-date" bind:value={eventDate} required />
        </div>

        <button type="submit" class="btn-primary submit-btn" disabled={isSubmitting}>
          {isSubmitting ? 'SUBMITTING REQUEST...' : 'REQUEST CONSULTATION NOW'}
        </button>
      </form>
      
      <div class="form-footer">
        🛡️ Securely connected. Your inquiry will be registered instantly in the Admin Dashboard.
      </div>
    </div>
  </div>
{/if}

<style>
  .venues-container {
    padding: 8rem 4rem 4rem;
    max-width: 1400px;
    margin: 0 auto;
    font-family: var(--font-sans);
    color: var(--text-primary);
    background: var(--bg-gradient);
    min-height: 100vh;
  }

  .venues-hero {
    text-align: center;
    margin-bottom: 4rem;
  }
  .eyebrow {
    font-size: 0.8rem;
    letter-spacing: 4px;
    color: var(--accent-gold);
    text-transform: uppercase;
    display: block;
    margin-bottom: 1rem;
  }
  .venues-hero h1 {
    font-size: clamp(2.5rem, 5vw, 4rem);
    font-family: var(--font-serif);
    margin-bottom: 1rem;
    font-weight: normal;
    color: var(--text-primary);
  }
  .subtitle {
    color: var(--text-secondary);
    font-size: 1.1rem;
    max-width: 600px;
    margin: 0 auto 2rem;
  }
  .accent-line {
    width: 60px;
    height: 2px;
    background-color: var(--accent-gold);
    margin: 0 auto;
  }

  /* Controls Panel */
  .controls-panel {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2rem;
    margin-bottom: 4rem;
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid var(--card-border);
    padding: 1.5rem 2rem;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
  }
  .search-box {
    position: relative;
    flex: 1;
    max-width: 500px;
  }
  .search-box input {
    width: 100%;
    padding: 1rem 1.5rem 1rem 3rem;
    background: #ffffff;
    border: 1px solid var(--card-border);
    border-radius: 8px;
    color: var(--text-primary);
    font-size: 1rem;
    outline: none;
    transition: all 0.3s ease;
  }
  .search-box input:focus {
    border-color: var(--accent-gold);
    box-shadow: 0 0 15px rgba(212, 175, 55, 0.1);
  }
  .search-icon {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    opacity: 0.5;
  }

  .filter-groups {
    display: flex;
    gap: 1rem;
  }
  .select-wrapper {
    position: relative;
    flex: 1;
    min-width: 180px;
  }
  .select-wrapper select {
    width: 100%;
    appearance: none;
    padding: 1rem 3rem 1rem 1.5rem;
    background: #ffffff;
    border: 1px solid var(--card-border);
    border-radius: 8px;
    color: var(--text-primary);
    font-size: 0.95rem;
    outline: none;
    cursor: pointer;
    transition: all 0.3s ease;
  }
  .select-wrapper select:focus {
    border-color: var(--accent-gold);
  }
  .select-wrapper::after {
    content: '▼';
    font-size: 0.8rem;
    position: absolute;
    right: 1.2rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-secondary);
    pointer-events: none;
  }

  /* Grid Layout */
  .venues-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2.5rem;
  }

  /* Venue Card */
  .venue-card {
    background: #ffffff;
    border: 1px solid var(--card-border);
    border-radius: 16px;
    overflow: hidden;
    position: relative;
    display: flex;
    flex-direction: column;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    cursor: pointer;
  }
  .venue-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 4px;
    background: var(--accent-gradient);
    opacity: 0;
    transition: opacity 0.3s ease;
    z-index: 2;
  }
  .venue-card:hover {
    transform: translateY(-10px);
    box-shadow: 0 20px 40px rgba(212, 175, 55, 0.15);
    border-color: rgba(212, 175, 55, 0.3);
  }
  .venue-card:hover::before {
    opacity: 1;
  }

  /* Badges */
  .discount-badge {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: var(--accent-gradient);
    color: #fff;
    font-size: 0.75rem;
    font-weight: bold;
    padding: 0.4rem 0.8rem;
    border-radius: 4px;
    z-index: 2;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
    letter-spacing: 1px;
  }

  .venue-image-wrapper {
    width: 100%;
    height: 240px;
    overflow: hidden;
    position: relative;
  }
  .venue-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s ease;
  }
  .venue-card:hover .venue-image {
    transform: scale(1.08);
  }

  .venue-info {
    padding: 2rem;
    display: flex;
    flex-direction: column;
    flex-grow: 1;
  }

  .location-row {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin-bottom: 0.5rem;
    font-size: 0.85rem;
    color: var(--accent-gold);
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .venue-title {
    font-size: 1.4rem;
    font-family: var(--font-serif);
    margin-bottom: 1rem;
    line-height: 1.3;
    font-weight: 600;
    color: #000000; /* Force Venue Name to be in BLACK */
  }

  /* Stats Row */
  .stats-row {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    margin-bottom: 1.2rem;
  }
  .stat-item {
    font-size: 0.85rem;
    color: var(--text-secondary);
    display: flex;
    align-items: center;
  }
  .star-rating {
    color: var(--accent-gold);
    font-weight: bold;
  }
  .divider {
    width: 1px;
    height: 12px;
    background: rgba(0, 0, 0, 0.1);
  }

  .venue-desc {
    font-size: 0.9rem;
    color: var(--text-secondary);
    line-height: 1.6;
    margin-bottom: 2rem;
  }

  /* Card Buttons */
  .card-buttons {
    display: flex;
    margin-top: auto;
  }
  .full-width-btn {
    width: 100%;
    text-align: center;
    padding: 0.9rem;
    font-size: 0.85rem;
    letter-spacing: 1.5px;
    border: none;
    border-radius: 4px;
    font-weight: bold;
    cursor: pointer;
    background: var(--accent-gradient);
    color: #fff;
    box-shadow: 0 4px 15px var(--accent-glow);
    transition: all 0.3s ease;
  }
  .full-width-btn:hover {
    background: var(--accent-gold-hover);
    transform: translateY(-2px);
  }

  /* Popup Modal Overlay */
  .modal-overlay {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 2rem;
  }
  .modal-card {
    background: #ffffff;
    border: 1px solid var(--accent-gold);
    border-radius: 16px;
    width: 100%;
    max-width: 500px;
    padding: 3rem;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
    position: relative;
    max-height: 90vh;
    overflow-y: auto;
  }
  .modal-header {
    margin-bottom: 2.5rem;
  }
  .modal-header .badge {
    background: var(--accent-gradient);
    color: #fff;
    font-size: 0.7rem;
    font-weight: bold;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    letter-spacing: 1px;
    display: inline-block;
    margin-bottom: 0.8rem;
  }
  .modal-header h2 {
    font-size: 1.8rem;
    font-family: var(--font-serif);
    margin: 0;
    color: #000;
    font-weight: 600;
  }
  .venue-loc-txt {
    font-size: 0.9rem;
    color: var(--accent-gold);
    margin-top: 0.25rem;
  }
  .close-modal {
    position: absolute;
    top: 1.5rem;
    right: 1.5rem;
    background: transparent;
    border: none;
    color: var(--text-secondary);
    font-size: 2rem;
    cursor: pointer;
    line-height: 0.5;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .form-group label {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--text-secondary);
  }
  .form-group input {
    background: rgba(0, 0, 0, 0.02);
    border: 1px solid var(--card-border);
    padding: 1rem;
    color: var(--text-primary);
    border-radius: 6px;
    font-family: var(--font-sans);
    font-size: 0.95rem;
    outline: none;
    transition: border-color 0.3s ease;
  }
  .form-group input:focus {
    border-color: var(--accent-gold);
    background: #ffffff;
  }
  
  .submit-btn {
    padding: 1.1rem;
    font-weight: bold;
    letter-spacing: 1.5px;
    font-size: 0.9rem;
    cursor: pointer;
    border: none;
    border-radius: 6px;
    margin-top: 1rem;
    width: 100%;
    background: var(--accent-gradient);
    color: #fff;
    box-shadow: 0 4px 15px var(--accent-glow);
  }
  .submit-btn:hover {
    background: var(--accent-gold-hover);
    transform: translateY(-2px);
  }
  .submit-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  .form-footer {
    text-align: center;
    color: var(--text-secondary);
    font-size: 0.75rem;
    margin-top: 1.5rem;
    line-height: 1.4;
  }

  /* Loader */
  .loader-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 5rem 0;
    color: var(--text-secondary);
  }
  .loader {
    width: 40px;
    height: 40px;
    border: 3px solid rgba(212, 175, 55, 0.2);
    border-radius: 50%;
    border-top-color: var(--accent-gold);
    animation: spin 1s ease-in-out infinite;
    margin-bottom: 1.5rem;
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .no-results {
    text-align: center;
    padding: 5rem 0;
    color: var(--text-secondary);
  }
  .no-results h3 {
    font-family: var(--font-serif);
    color: var(--accent-gold);
    font-size: 1.8rem;
    margin-bottom: 0.5rem;
    font-weight: normal;
  }

  /* Responsive styling */
  @media (max-width: 1200px) {
    .venues-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  @media (max-width: 768px) {
    .venues-container {
      padding: 6rem 1.5rem 3rem;
    }
    .controls-panel {
      flex-direction: column;
      align-items: stretch;
      gap: 1rem;
      padding: 1.5rem;
    }
    .search-box {
      max-width: none;
    }
    .filter-groups {
      flex-direction: column;
    }
    .venues-grid {
      grid-template-columns: 1fr;
      gap: 2rem;
    }
    .modal-card {
      padding: 2rem 1.5rem;
    }
  }
</style>
