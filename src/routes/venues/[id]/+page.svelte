<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { databases } from '$lib/appwrite';
  import { ID } from 'appwrite';
  import { toast } from '$lib/stores/toast';

  const DATABASE_ID = '6a28694e0011040384f9';
  const VENUES_COLLECTION = 'Venues';
  const INQUIRIES_COLLECTION = 'VenueInquiries';

  let venueId = $derived($page.params.id as string);
  let venue = $state<any>(null);
  let isLoading = $state(true);

  // Inquiry form data
  let customerName = $state('');
  let customerPhone = $state('');
  let customerEmail = $state('');
  let eventDate = $state('');
  let isSubmitting = $state(false);

  // Active gallery image
  let activeImage = $state('');
  let imagesList = $derived(venue?.images ? venue.images.split(',').map((img: string) => img.trim()) : []);

  onMount(async () => {
    try {
      venue = await databases.getDocument(DATABASE_ID, VENUES_COLLECTION, venueId);
      if (venue.images) {
        activeImage = venue.images.split(',')[0].trim();
      }
    } catch (error) {
      console.error('Error loading venue:', error);
      toast.show('Failed to load venue details.', 'error');
    } finally {
      isLoading = false;
    }
  });

  function scrollToInquiry() {
    document.getElementById('inquiry-form-section')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function handleInquiry(e: SubmitEvent) {
    e.preventDefault();
    if (!customerName || !customerPhone || !customerEmail || !eventDate) {
      toast.show('Please fill out all inquiry fields.', 'error');
      return;
    }

    isSubmitting = true;
    try {
      await databases.createDocument(DATABASE_ID, INQUIRIES_COLLECTION, ID.unique(), {
        name: customerName,
        phone: customerPhone,
        email: customerEmail,
        venueId: venueId,
        venueName: venue.name,
        eventDate: eventDate
      });

      toast.show('Your consultation request has been logged. Our concierge will contact you soon.', 'success');
      customerName = '';
      customerPhone = '';
      customerEmail = '';
      eventDate = '';
    } catch (err) {
      console.error('Inquiry submission error:', err);
      toast.show('Failed to submit inquiry. Please try again.', 'error');
    } finally {
      isSubmitting = false;
    }
  }
</script>

<svelte:head>
  {#if venue}
    <title>{venue.name} - Luxury Venues | Event Bright</title>
    <meta name="description" content={venue.description} />
  {:else}
    <title>Venue Details - Event Bright</title>
  {/if}
</svelte:head>

<div class="details-container">
  {#if isLoading}
    <div class="loader-container">
      <div class="loader"></div>
      <p>Architecting venue details...</p>
    </div>
  {:else if !venue}
    <div class="error-container">
      <h2>Venue Not Found</h2>
      <p>We couldn't locate this venue. It may have been deactivated or removed.</p>
      <a href="/venues" class="btn-primary">Back to Venues</a>
    </div>
  {:else}
    <!-- Back Button -->
    <a href="/venues" class="back-link">← BACK TO ALL VENUES</a>

    <div class="venue-main-header">
      <div class="location-badge">📍 {venue.location}</div>
      <h1>{venue.name}</h1>
      {#if venue.discount && parseInt(venue.discount) > 0}
        <span class="offer-banner">🏷️ Special Deal: {venue.discount} Off</span>
      {/if}
    </div>

    <!-- Layout: Gallery Left, Sticky Form Right -->
    <div class="details-grid">
      <div class="left-column">
        <!-- Gallery Section -->
        <div class="gallery-showcase">
          <div class="main-image-wrapper">
            <img 
              src={activeImage || 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80'} 
              alt={venue.name} 
              class="main-image"
              onerror={(e) => { (e.currentTarget as HTMLImageElement).src='https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80'; }}
            />
          </div>
          
          {#if imagesList.length > 1}
            <div class="thumbnails-grid">
              {#each imagesList as img}
                <button 
                  class="thumb-btn {activeImage === img ? 'active' : ''}" 
                  onclick={() => activeImage = img}
                >
                  <img 
                    src={img} 
                    alt="Thumbnail" 
                    class="thumb-img"
                    onerror={(e) => { (e.currentTarget as HTMLImageElement).src='https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80'; }}
                  />
                </button>
              {/each}
            </div>
          {/if}
        </div>

        <!-- Venue Information -->
        <div class="venue-description-box card">
          <h2>About the Venue</h2>
          <p class="description-text">{venue.description || 'No description provided.'}</p>
        </div>

        <!-- Highlights & Specs Grid -->
        <div class="specs-grid">
          <div class="spec-card">
            <span class="icon">👥</span>
            <strong>Capacity</strong>
            <span>{venue.capacity || 'Not specified'}</span>
          </div>
          <div class="spec-card">
            <span class="icon">🚗</span>
            <strong>Parking</strong>
            <span>{venue.parking || 'Not specified'}</span>
          </div>
          <div class="spec-card">
            <span class="icon">❄️</span>
            <strong>Air Conditioning</strong>
            <span>{venue.acAvailable || 'Not specified'}</span>
          </div>
          <div class="spec-card">
            <span class="icon">🍽️</span>
            <strong>Catering Policy</strong>
            <span>{venue.cateringPolicy || 'Not specified'}</span>
          </div>
        </div>

        <!-- Map & Location details -->
        <div class="map-card card">
          <h2>Location & Directions</h2>
          <p>This venue is based in <strong>{venue.location}</strong>.</p>
          
          <!-- Mockup Map Visualizer -->
          <div class="mock-map">
            <div class="map-marker">📍</div>
            <span>Stunning premium neighborhood map integration</span>
          </div>

          {#if venue.mapsLink}
            <a href={venue.mapsLink} target="_blank" rel="noopener noreferrer" class="btn-outline map-btn">
              🗺️ OPEN IN GOOGLE MAPS
            </a>
          {/if}
        </div>

        <!-- Contacts Info -->
        <div class="contact-details-box card">
          <h2>Venue Contact Details</h2>
          <div class="contact-row">
            <span>📞 Phone:</span>
            <strong>{venue.contactInfo || '+91 98451 29384'}</strong>
          </div>
          <div class="contact-row">
            <span>⭐ Rating:</span>
            <strong>{venue.rating || '4.5'} Stars ({venue.eventsHosted || '12'} events successfully hosted)</strong>
          </div>
        </div>
      </div>

      <!-- Right Column: Consultation Booking Form -->
      <div class="right-column" id="inquiry-form-section">
        <div class="consultation-form-card">
          <span class="badge">CONSULTATION</span>
          <h3>Request Booking Consultation</h3>
          <p class="subtitle">Book a private tour or inquire about prices, availability, and exclusive packages.</p>
          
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
              {isSubmitting ? 'SENDING INQUIRY...' : 'REQUEST CONSULTATION NOW'}
            </button>
          </form>
          
          <div class="form-footer">
            🛡️ Your information is safe and shared only with the venue planner.
          </div>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .details-container {
    padding: 8rem 4rem 4rem;
    max-width: 1400px;
    margin: 0 auto;
    font-family: var(--font-sans);
    color: var(--text-primary);
    background: var(--bg-gradient);
    min-height: 100vh;
  }

  .back-link {
    color: var(--accent-gold);
    text-decoration: none;
    font-size: 0.85rem;
    font-weight: bold;
    letter-spacing: 2px;
    display: inline-block;
    margin-bottom: 2rem;
    transition: transform 0.3s ease;
  }
  .back-link:hover {
    transform: translateX(-5px);
  }

  .venue-main-header {
    margin-bottom: 3rem;
  }
  .location-badge {
    color: var(--accent-gold);
    text-transform: uppercase;
    font-size: 0.85rem;
    font-weight: bold;
    letter-spacing: 1.5px;
    margin-bottom: 0.5rem;
  }
  .venue-main-header h1 {
    font-size: clamp(2.5rem, 5vw, 3.8rem);
    font-family: var(--font-serif);
    margin: 0 0 1rem 0;
    font-weight: normal;
    color: #fff;
    line-height: 1.2;
  }
  .offer-banner {
    display: inline-block;
    background: rgba(212, 175, 55, 0.15);
    border: 1px solid var(--accent-gold);
    color: var(--accent-gold);
    font-weight: bold;
    font-size: 0.85rem;
    padding: 0.4rem 1rem;
    border-radius: 50px;
    letter-spacing: 1px;
  }

  /* Grid Layout */
  .details-grid {
    display: grid;
    grid-template-columns: 1.8fr 1.2fr;
    gap: 4rem;
    align-items: start;
  }

  .card {
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    padding: 2.5rem;
    border-radius: 12px;
    margin-bottom: 2.5rem;
  }
  .card h2 {
    font-family: var(--font-serif);
    color: var(--accent-gold);
    font-size: 1.8rem;
    margin-bottom: 1.5rem;
    font-weight: normal;
  }

  /* Gallery Section */
  .gallery-showcase {
    margin-bottom: 2.5rem;
  }
  .main-image-wrapper {
    width: 100%;
    height: 480px;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid var(--card-border);
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    margin-bottom: 1rem;
  }
  .main-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .thumbnails-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 1rem;
  }
  .thumb-btn {
    border: 2px solid transparent;
    background: transparent;
    padding: 0;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    height: 80px;
    transition: all 0.3s ease;
  }
  .thumb-btn.active {
    border-color: var(--accent-gold);
    box-shadow: 0 4px 10px rgba(212,175,55,0.2);
  }
  .thumb-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  /* Description Box */
  .description-text {
    font-size: 1.05rem;
    line-height: 1.8;
    color: var(--text-secondary);
  }

  /* Specs Grid */
  .specs-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
    margin-bottom: 2.5rem;
  }
  .spec-card {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid var(--card-border);
    border-radius: 8px;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .spec-card .icon {
    font-size: 2rem;
    margin-bottom: 0.5rem;
  }
  .spec-card strong {
    color: var(--accent-gold);
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 0.25rem;
  }
  .spec-card span {
    font-size: 1.1rem;
    color: var(--text-primary);
  }

  /* Map Mockup */
  .mock-map {
    height: 250px;
    background: linear-gradient(135deg, rgba(212,175,55,0.05) 0%, rgba(0,0,0,0.4) 100%);
    border: 1px dashed var(--accent-gold);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-bottom: 1.5rem;
    color: var(--text-secondary);
    font-style: italic;
    gap: 0.5rem;
  }
  .map-marker {
    font-size: 2.5rem;
    animation: bounce 2s infinite;
  }
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
  .map-btn {
    display: inline-block;
    padding: 1rem 2rem;
    font-weight: bold;
    letter-spacing: 1.5px;
    font-size: 0.85rem;
    text-decoration: none;
    text-align: center;
    width: 100%;
    border-radius: 6px;
  }

  /* Contacts Box */
  .contact-row {
    display: flex;
    justify-content: space-between;
    padding: 1rem 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    font-size: 1.05rem;
  }
  .contact-row:last-child {
    border-bottom: none;
  }
  .contact-row span {
    color: var(--text-secondary);
  }
  .contact-row strong {
    color: var(--accent-gold);
  }

  /* Sticky Consultation Form Card */
  .consultation-form-card {
    background: var(--card-bg);
    border: 1px solid var(--accent-gold);
    padding: 3rem;
    border-radius: 16px;
    box-shadow: 0 15px 40px rgba(0,0,0,0.4);
    position: sticky;
    top: 10rem;
  }
  .consultation-form-card .badge {
    background: var(--accent-gradient);
    color: #fff;
    font-size: 0.7rem;
    font-weight: bold;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    letter-spacing: 1px;
    display: inline-block;
    margin-bottom: 1rem;
  }
  .consultation-form-card h3 {
    font-size: 1.8rem;
    font-family: var(--font-serif);
    margin: 0 0 0.5rem 0;
    font-weight: normal;
    color: #fff;
  }
  .consultation-form-card .subtitle {
    color: var(--text-secondary);
    font-size: 0.9rem;
    line-height: 1.5;
    margin: 0 0 2rem 0;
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
    background: rgba(255,255,255,0.03);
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
    background: rgba(255,255,255,0.05);
  }
  
  .submit-btn {
    padding: 1.2rem;
    font-weight: bold;
    letter-spacing: 1.5px;
    font-size: 0.9rem;
    cursor: pointer;
    border: none;
    border-radius: 6px;
    margin-top: 1rem;
    width: 100%;
  }

  .form-footer {
    text-align: center;
    color: var(--text-secondary);
    font-size: 0.75rem;
    margin-top: 1.5rem;
    line-height: 1.4;
  }

  /* Loader & Error states */
  .loader-container, .error-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 10rem 0;
    text-align: center;
    color: var(--text-secondary);
  }
  .error-container h2 {
    font-family: var(--font-serif);
    color: var(--accent-gold);
    font-size: 2.2rem;
    margin-bottom: 0.5rem;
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

  /* Responsive Styling */
  @media (max-width: 1024px) {
    .details-grid {
      grid-template-columns: 1fr;
      gap: 3rem;
    }
    .consultation-form-card {
      position: static;
      max-width: 600px;
      margin: 0 auto;
    }
  }

  @media (max-width: 768px) {
    .details-container {
      padding: 6rem 1.5rem 3rem;
    }
    .thumbnails-grid {
      grid-template-columns: repeat(4, 1fr);
    }
    .specs-grid {
      grid-template-columns: 1fr;
    }
    .card {
      padding: 1.5rem;
    }
    .consultation-form-card {
      padding: 2rem 1.5rem;
    }
  }
</style>
