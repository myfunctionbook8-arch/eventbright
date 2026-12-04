<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { ID, Query } from 'appwrite';
	import { fade, fly } from 'svelte/transition';
	import { toast } from '$lib/stores/toast';
	import mockVendors from '$lib/vendors.json';

	const DATABASE_ID = '6a28694e0011040384f9';
	const COLLECTION_ID = '6a2972fe00315904ddee'; // Vendors collection

	let vendors = $state<any[]>([]);
	let isLoading = $state(true);

	// Filter and Search states
	let searchQuery = $state('');
	let selectedCategory = $state('all');
	let selectedLocation = $state('all');
	let sortBy = $state('popularity'); // popularity, rating, events, discount

	// Inquiry Form & Modal states
	let selectedVendor = $state<any>(null);
	let showInquiryModal = $state(false);
	let customerName = $state('');
	let customerPhone = $state('');
	let eventDate = $state('');
	let isSubmitting = $state(false);

	let categories = $derived.by(() => {
		const cats = new Set(vendors.map((v) => v.category).filter(Boolean));
		return ['all', ...Array.from(cats)].sort();
	});

	let locations = $derived.by(() => {
		let locSet = new Set<string>();
		vendors.forEach((v) => {
			if (v.location) {
				v.location.split(',').forEach((l: string) => locSet.add(l.trim()));
			}
		});
		return ['all', ...Array.from(locSet)].sort();
	});

	let filteredVendors = $derived.by(() => {
		let result = [...vendors];

		// Search query filter
		if (searchQuery.trim()) {
			const query = searchQuery.toLowerCase();
			result = result.filter(
				(v) =>
					(v.name || '').toLowerCase().includes(query) ||
					(v.location || '').toLowerCase().includes(query)
			);
		}

		// Category filter
		if (selectedCategory !== 'all') {
			result = result.filter((v) => v.category === selectedCategory);
		}

		// Location filter
		if (selectedLocation !== 'all') {
			result = result.filter((v) => (v.location || '').includes(selectedLocation));
		}

		// Sort
		result.sort((a, b) => {
			if (sortBy === 'rating') {
				return parseFloat(b.starRating || '0') - parseFloat(a.starRating || '0');
			} else if (sortBy === 'events') {
				return parseInt(b.eventsDone || '0') - parseInt(a.eventsDone || '0');
			} else if (sortBy === 'discount') {
				const discA = parseInt(String(a.discount || '0').replace('%', ''));
				const discB = parseInt(String(b.discount || '0').replace('%', ''));
				return discB - discA;
			} else {
				// Popularity: default
				const scoreA = parseInt(a.eventsDone || '0') * parseFloat(a.starRating || '0');
				const scoreB = parseInt(b.eventsDone || '0') * parseFloat(b.starRating || '0');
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
			vendors = response.documents;
		} catch (error) {
			console.error('Error fetching vendors:', error);
			if (
				(error as any).code >= 500 ||
				error.message === 'Failed to fetch' ||
				error.message === 'Network request failed'
			) {
				toast.show(`Appwrite is unreachable (${error.message}). Loading offline data.`, 'warning');
			} else {
				toast.show('Appwrite is unreachable. Loading offline data.', 'warning');
			}
			vendors = mockVendors.map((v, i) => ({
				$id: 'mock-' + i,
				name: v['Vendor Name'],
				category: v.Category,
				location: v.Location,
				budgetTier: v['Budget Tier'],
				price: v.Price,
				services: v.Services,
				description: v.Description
			}));
		} finally {
			isLoading = false;
		}
	});

	function openInquiry(vendor: any) {
		selectedVendor = vendor;
		showInquiryModal = true;
		customerName = '';
		customerPhone = '';
		eventDate = '';
	}

	async function handleInquiry(e: Event) {
		e.preventDefault();
		if (!customerName || !customerPhone) {
			toast.show('Please enter your name and phone number.', 'error');
			return;
		}

		isSubmitting = true;
		try {
			const vendorLocation = Array.isArray(selectedVendor.location)
				? selectedVendor.location.join(', ')
				: String(selectedVendor.location || 'Not provided');
			await databases.createDocument(DATABASE_ID, 'Consultations', ID.unique(), {
				name: customerName,
				phone: customerPhone,
				// Keep the field compatible with the existing table schema while no longer asking users for email.
				email: '',
				// Consultations currently requires an address; use the selected vendor location as context.
				address: vendorLocation.slice(0, 255),
				selectedVendors: JSON.stringify({
					vendorId: selectedVendor.$id || selectedVendor.id || '',
					vendorName: selectedVendor.name || '',
					category: selectedVendor.category || ''
				}),
				requirements: `Inquiry specifically for vendor: ${selectedVendor.name} (${selectedVendor.category})${eventDate ? `\nEvent Date: ${eventDate}` : ''}`,
				city: vendorLocation.slice(0, 100)
			});

			toast.show('Your inquiry has been sent to the vendor!', 'success');
			showInquiryModal = false;
		} catch (error) {
			console.error('Inquiry submit error:', error);
			const message = error instanceof Error ? error.message : 'Unknown Appwrite error';
			toast.show(`Failed to submit inquiry: ${message}`, 'error');
		} finally {
			isSubmitting = false;
		}
	}
</script>

<svelte:head>
	<title>Elite Event Vendors - Event Bright</title>
	<meta
		name="description"
		content="Discover premium wedding vendors, photographers, caterers, and decorators curated for grand celebrations."
	/>
</svelte:head>

<div class="venues-container">
	<!-- Hero Section -->
	<section class="venues-hero">
		<span class="eyebrow">ELITE PROFESSIONALS</span>
		<h1>Premium Event Vendors</h1>
		<p class="subtitle">
			A curated portfolio of the finest photographers, caterers, makeup artists, and decorators.
		</p>
		<div class="accent-line"></div>
	</section>

	<!-- Filter & Search Controls -->
	<section class="controls-panel">
		<div class="search-box">
			<input type="text" placeholder="Search by vendor name or city..." bind:value={searchQuery} />
			<span class="search-icon">🔍</span>
		</div>

		<div class="filter-groups">
			<div class="select-wrapper">
				<select bind:value={selectedCategory}>
					<option value="all">All Categories</option>
					{#each categories.filter((c) => c !== 'all') as cat}
						<option value={cat}>{cat}</option>
					{/each}
				</select>
			</div>

			<div class="select-wrapper">
				<select bind:value={selectedLocation}>
					<option value="all">All Locations</option>
					{#each locations.filter((l) => l !== 'all') as loc}
						<option value={loc}>{loc}</option>
					{/each}
				</select>
			</div>

			<div class="select-wrapper">
				<select bind:value={sortBy}>
					<option value="popularity">Sort: Popularity</option>
					<option value="rating">Sort: Highest Rated</option>
					<option value="events">Sort: Events Done</option>
					<option value="discount">Sort: Special Offers</option>
				</select>
			</div>
		</div>
	</section>

	<!-- Venue Cards Grid -->
	{#if isLoading}
		<div class="loader-container">
			<div class="loader"></div>
			<p>Loading elite vendors...</p>
		</div>
	{:else if filteredVendors.length === 0}
		<div class="no-results" in:fade>
			<h3>No elite vendors match your criteria.</h3>
			<p>Try refining your search or locations filter.</p>
		</div>
	{:else}
		<div class="venues-grid">
			{#each filteredVendors as vendor, index (vendor.$id)}
				<div
					role="button"
					tabindex="0"
					class="venue-card"
					in:fly={{ y: 50, duration: 600, delay: Math.min(index * 100, 800) }}
					onclick={() => openInquiry(vendor)}
					onkeydown={(e) => e.key === 'Enter' && openInquiry(vendor)}
					style="text-align: left; display: flex; flex-direction: column;"
				>
					<!-- Content Details -->
					<div class="venue-info">
						<div
							style="display:flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;"
						>
							<div class="location-row" style="margin-bottom: 0;">
								<span class="pin">📍</span>
								<span class="location-text" style="font-size: 0.75rem;"
									>{vendor.location ? vendor.location.split(',')[0] : 'Various'}</span
								>
							</div>
							<div style="display:flex; gap: 0.5rem; align-items: center;">
								{#if vendor.discount && parseInt(vendor.discount) > 0}
									<span
										style="font-size: 0.7rem; font-weight: bold; padding: 0.2rem 0.6rem; border-radius: 4px; background: var(--accent-gradient); color: #fff; letter-spacing: 0.5px;"
										>Upto {vendor.discount}% OFF</span
									>
								{/if}
								<span
									class="location-text"
									style="font-size: 0.75rem; background: rgba(212,175,55,0.1); color: var(--accent-gold); padding: 0.2rem 0.6rem; border-radius: 4px; font-weight: bold;"
									>{vendor.category}</span
								>
							</div>
						</div>

						<h3 class="venue-title">{vendor.name}</h3>

						{#if vendor.startingPrice}
							<div
								style="font-size: 1.1rem; color: var(--accent-gold); font-weight: bold; margin-bottom: 1rem;"
							>
								<span
									style="font-size: 0.75rem; color: var(--text-secondary); text-transform: uppercase; font-weight: normal; margin-right: 0.3rem;"
									>Starts at</span
								>
								{vendor.startingPrice}
							</div>
						{/if}

						<!-- Stats Metadata Row -->
						<div class="stats-row">
							<div class="stat-item">
								<span class="star-rating" style="letter-spacing: 2px;">★★★★★</span>
							</div>
							<div class="divider"></div>
							<div class="stat-item">
								<span class="events-count">💼 {vendor.eventsDone || '25'}+ Events</span>
							</div>
						</div>

						<!-- Description -->
						<p class="venue-desc">
							{vendor.description
								? vendor.description.substring(0, 100) + '...'
								: 'Premium wedding and event professional equipped with state-of-the-art facilities.'}
						</p>

						{#if vendor.services}
							<div style="margin-bottom: 1.5rem; display: flex; flex-wrap: wrap; gap: 0.5rem;">
								{#each vendor.services.split(',').slice(0, 3) as service}
									<span
										style="font-size: 0.7rem; background: rgba(0,0,0,0.04); border: 1px solid rgba(0,0,0,0.05); padding: 0.2rem 0.5rem; border-radius: 4px;"
										>{service.trim()}</span
									>
								{/each}
							</div>
						{/if}
						{#if vendor.acType && vendor.acType !== 'Not specified'}
							<span class="vendor-detail-chip">❄ {vendor.acType}</span>
						{/if}
						{#if vendor.phone}
							<a class="vendor-detail-chip vendor-phone" href={`tel:${vendor.phone}`} onclick={(e) => e.stopPropagation()}>☎ {vendor.phone}</a>
						{/if}

						<!-- Action Buttons -->
						<div class="card-buttons">
							<button
								class="btn-primary full-width-btn"
								onclick={(e) => {
									e.stopPropagation();
									openInquiry(vendor);
								}}
							>
								INQUIRE NOW
							</button>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>

<!-- Popup Modal Form -->
{#if showInquiryModal && selectedVendor}
	<div
		class="modal-overlay"
		onclick={() => (showInquiryModal = false)}
		transition:fade={{ duration: 200 }}
		role="button"
		tabindex="0"
		onkeydown={(e) => e.key === 'Escape' && (showInquiryModal = false)}
	>
		<div
			class="modal-card"
			onclick={(e) => e.stopPropagation()}
			in:fly={{ y: 50, duration: 300 }}
			role="dialog"
			tabindex="-1"
		>
			<div class="modal-header">
				<span class="badge">VENDOR INQUIRY</span>
				<h2>{selectedVendor.name}</h2>
				<p class="venue-loc-txt">{selectedVendor.category} • 📍 {selectedVendor.location}</p>
				<button class="close-modal" onclick={() => (showInquiryModal = false)}>&times;</button>
			</div>

			<form onsubmit={handleInquiry}>
				<div class="form-group">
					<label for="c-name">Full Name *</label>
					<input
						type="text"
						id="c-name"
						bind:value={customerName}
						placeholder="Enter your full name"
						required
					/>
				</div>

				<div class="form-group">
					<label for="c-phone">Phone Number *</label>
					<input
						type="tel"
						id="c-phone"
						bind:value={customerPhone}
						placeholder="e.g. +91 99999 88888"
						required
					/>
				</div>

				<div class="form-group">
					<label for="c-date">Event Date <span>(optional)</span></label>
					<input type="date" id="c-date" bind:value={eventDate} />
				</div>

				<button type="submit" class="btn-primary submit-btn" disabled={isSubmitting}>
					{isSubmitting ? 'SENDING...' : 'SEND INQUIRY'}
				</button>
			</form>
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
	.vendor-detail-chip { display: inline-block; margin: .35rem .35rem 0 0; padding: .25rem .5rem; border: 1px solid rgba(212,175,55,.35); border-radius: 999px; color: var(--text-secondary); font-size: .72rem; text-decoration: none; }
	.vendor-phone { color: var(--accent-gold); }

	.venues-hero {
		text-align: center;
		padding: 6rem 2rem 4rem;
		margin: -8rem -4rem 4rem;
		background:
			linear-gradient(to bottom, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.3) 100%),
			url('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1600&q=80')
				center/cover;
		color: #fff;
		border-radius: 0 0 20px 20px;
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
		color: #fff;
	}
	.subtitle {
		color: rgba(255, 255, 255, 0.9);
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

	.venues-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 2rem;
	}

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
		top: 0;
		left: 0;
		right: 0;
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
		color: #000000;
	}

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
		margin-bottom: 1.5rem;
	}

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

	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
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
		to {
			transform: rotate(360deg);
		}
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

	@media (max-width: 1200px) {
		.venues-grid {
			grid-template-columns: repeat(3, 1fr);
		}
	}
	@media (max-width: 900px) {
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
